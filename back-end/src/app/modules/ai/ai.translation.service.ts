import crypto from 'crypto';
import httpStatus from 'http-status';
import { GoogleGenAI, Type } from '@google/genai';
import config from '../../config';
import AppError from '../../error/appError';
import { pool } from '../../../utils/pg';
import {
  TranslateMessagePayload,
  TranslationPreference,
  TranslationPreferencePayload,
  TranslationResult,
} from './ai.interface';

const BANGLA_REGEX = /[\u0980-\u09FF]/;

export const hasBangla = (value: string): boolean => BANGLA_REGEX.test(value || '');

export const SUPPORTED_LANGUAGES: Record<string, string> = {
  auto: 'Auto (English ↔ Bangla)',
  en: 'English',
  bn: 'Bangla',
  es: 'Spanish',
  fr: 'French',
  de: 'German',
  hi: 'Hindi',
  ar: 'Arabic',
  ja: 'Japanese',
  ko: 'Korean',
  zh: 'Chinese (Simplified)',
  pt: 'Portuguese',
  ru: 'Russian',
};

let geminiClient: GoogleGenAI | null = null;

const getGeminiClient = (): GoogleGenAI => {
  const apiKey = config.gemini?.api_key;
  if (!apiKey) {
    throw new AppError(
      httpStatus.SERVICE_UNAVAILABLE,
      'Gemini AI is not configured. Set GEMINI_API_KEY in the server environment.',
    );
  }
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({ apiKey });
  }
  return geminiClient;
};

const parseNumericId = (value: unknown): number | null => {
  if (value === undefined || value === null || value === '') return null;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
};

const normalizeTargetLang = (raw?: string): string => {
  const code = String(raw || 'auto').trim().toLowerCase();
  if (!SUPPORTED_LANGUAGES[code]) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      `Unsupported target language: ${raw}`,
    );
  }
  return code;
};

const resolveConcreteTargetLang = (text: string, requestedLang: string): string => {
  if (requestedLang !== 'auto') return requestedLang;
  // Complement the frontend hasBangla detection: Bangla -> English, non-Bangla -> Bangla.
  return hasBangla(text) ? 'en' : 'bn';
};

const hashText = (value: string): string =>
  crypto.createHash('sha256').update(value).digest('hex');

const assertMessageAccessible = async (messageId: number, currentUserId: number) => {
  const { rows } = await pool.query(
    `SELECT id, sender_id, receiver_id, group_id, text, is_deleted
     FROM messages
     WHERE id = $1
     LIMIT 1`,
    [messageId],
  );

  const message = rows[0];
  if (!message) {
    throw new AppError(httpStatus.NOT_FOUND, 'Message not found');
  }
  if (message.is_deleted) {
    throw new AppError(httpStatus.BAD_REQUEST, 'Cannot translate a deleted message');
  }

  if (message.group_id) {
    const memberCheck = await pool.query(
      `SELECT id FROM group_members WHERE group_id = $1 AND user_id = $2 LIMIT 1`,
      [message.group_id, currentUserId],
    );
    if (!memberCheck.rows.length) {
      throw new AppError(httpStatus.FORBIDDEN, 'You do not have access to this group message');
    }
  } else if (
    Number(message.sender_id) !== currentUserId &&
    Number(message.receiver_id) !== currentUserId
  ) {
    throw new AppError(httpStatus.FORBIDDEN, 'You do not have access to this message');
  }

  return message;
};

const getCachedTranslation = async (
  messageId: number,
  targetLang: string,
  textHash: string,
): Promise<{ translatedText: string; sourceLang: string } | null> => {
  try {
    const { rows } = await pool.query(
      `SELECT translated_text, source_lang
       FROM message_translations
       WHERE message_id = $1 AND target_lang = $2 AND source_text_hash = $3
       LIMIT 1`,
      [messageId, targetLang, textHash],
    );
    if (!rows.length) return null;
    return {
      translatedText: rows[0].translated_text,
      sourceLang: rows[0].source_lang || '',
    };
  } catch (err: any) {
    // Gracefully degrade if migration 13 hasn't been applied yet.
    if (err?.code === '42P01') return null;
    throw err;
  }
};

const saveCachedTranslation = async (
  messageId: number,
  targetLang: string,
  sourceLang: string,
  textHash: string,
  translatedText: string,
): Promise<void> => {
  try {
    await pool.query(
      `INSERT INTO message_translations (message_id, target_lang, source_lang, source_text_hash, translated_text, updated_at)
       VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP)
       ON CONFLICT (message_id, target_lang)
       DO UPDATE SET
         source_lang = EXCLUDED.source_lang,
         source_text_hash = EXCLUDED.source_text_hash,
         translated_text = EXCLUDED.translated_text,
         updated_at = CURRENT_TIMESTAMP`,
      [messageId, targetLang, sourceLang, textHash, translatedText],
    );
  } catch (err: any) {
    if (err?.code !== '42P01') {
      console.error('Failed to cache translation:', err);
    }
  }
};

const parseGeminiJson = (rawText: string): { translatedText: string; detectedSourceLang: string } => {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '');

  const parsed = JSON.parse(cleaned);
  return {
    translatedText: String(parsed?.translatedText || '').trim(),
    detectedSourceLang: String(parsed?.detectedSourceLang || '').trim().toLowerCase(),
  };
};

const callGeminiTranslate = async (
  text: string,
  targetLangCode: string,
): Promise<{ translatedText: string; detectedSourceLang: string }> => {
  const ai = getGeminiClient();
  const targetLangName = SUPPORTED_LANGUAGES[targetLangCode] || targetLangCode;

  const prompt = [
    `Translate the following chat message into ${targetLangName} (ISO code: "${targetLangCode}").`,
    'Rules:',
    '- Preserve conversational tone, emojis, URLs, @mentions, numbers, and line breaks.',
    '- Do not add commentary, notes, or quotes around the translation.',
    '- If the text is already written in the target language, return the original text naturally.',
    '- Return JSON with "translatedText" and "detectedSourceLang" (2-letter ISO 639-1 code such as "en" or "bn").',
    '',
    `Message:\n${text}`,
  ].join('\n');

  const response = await ai.models.generateContent({
    model: config.gemini.model,
    contents: prompt,
    config: {
      temperature: 0.1,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          translatedText: { type: Type.STRING },
          detectedSourceLang: { type: Type.STRING },
        },
        required: ['translatedText', 'detectedSourceLang'],
      },
    },
  });

  const raw = response.text || '';
  if (!raw.trim()) {
    throw new AppError(httpStatus.BAD_GATEWAY, 'Gemini returned an empty translation response');
  }

  const parsed = parseGeminiJson(raw);
  if (!parsed.translatedText) {
    throw new AppError(httpStatus.BAD_GATEWAY, 'Gemini translation result was empty');
  }

  return parsed;
};

const translateMessage = async (
  payload: TranslateMessagePayload,
  currentUser?: any,
): Promise<TranslationResult> => {
  const currentUserId = parseNumericId(currentUser?.id);
  if (!currentUserId) {
    throw new AppError(httpStatus.UNAUTHORIZED, 'Authentication is required');
  }

  const numericMessageId = parseNumericId(payload.messageId);
  let sourceText = typeof payload.text === 'string' ? payload.text : '';

  if (numericMessageId) {
    const dbMessage = await assertMessageAccessible(numericMessageId, currentUserId);
    if (!sourceText.trim()) {
      sourceText = String(dbMessage.text || '');
    }
  }

  const trimmedText = sourceText.trim();
  if (!trimmedText) {
    throw new AppError(httpStatus.BAD_REQUEST, 'Message text is required for translation');
  }
  if (trimmedText.length > 5000) {
    throw new AppError(httpStatus.BAD_REQUEST, 'Message text exceeds maximum translation length (5000 chars)');
  }

  const requestedLang = normalizeTargetLang(payload.targetLang);
  const resolvedTargetLang = resolveConcreteTargetLang(trimmedText, requestedLang);
  const textHash = hashText(trimmedText);

  if (numericMessageId) {
    const cached = await getCachedTranslation(numericMessageId, resolvedTargetLang, textHash);
    if (cached) {
      return {
        translatedText: cached.translatedText,
        sourceLang: cached.sourceLang || (hasBangla(trimmedText) ? 'bn' : 'en'),
        targetLang: resolvedTargetLang,
        cached: true,
        messageId: String(numericMessageId),
      };
    }
  }

  const aiResult = await callGeminiTranslate(trimmedText, resolvedTargetLang);
  const sourceLang = aiResult.detectedSourceLang || (hasBangla(trimmedText) ? 'bn' : 'en');

  if (numericMessageId) {
    await saveCachedTranslation(
      numericMessageId,
      resolvedTargetLang,
      sourceLang,
      textHash,
      aiResult.translatedText,
    );
  }

  return {
    translatedText: aiResult.translatedText,
    sourceLang,
    targetLang: resolvedTargetLang,
    cached: false,
    ...(numericMessageId ? { messageId: String(numericMessageId) } : {}),
  };
};

const resolveConversationTarget = (payload: TranslationPreferencePayload) => {
  const peerId = parseNumericId(payload.peerId);
  const groupId = parseNumericId(payload.groupId);
  if ((peerId && groupId) || (!peerId && !groupId)) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'Provide either peerId or groupId for conversation translation preference',
    );
  }
  return { peerId, groupId };
};

const getTranslationPreference = async (
  payload: TranslationPreferencePayload,
  currentUser?: any,
): Promise<TranslationPreference> => {
  const currentUserId = parseNumericId(currentUser?.id);
  if (!currentUserId) {
    throw new AppError(httpStatus.UNAUTHORIZED, 'Authentication is required');
  }

  const { peerId, groupId } = resolveConversationTarget(payload);

  try {
    const { rows } = await pool.query(
      peerId
        ? `SELECT translation_enabled, translation_target_lang
           FROM conversation_preferences
           WHERE user_id = $1 AND peer_id = $2
           LIMIT 1`
        : `SELECT translation_enabled, translation_target_lang
           FROM conversation_preferences
           WHERE user_id = $1 AND group_id = $2
           LIMIT 1`,
      [currentUserId, peerId ?? groupId],
    );

    const row = rows[0];
    return {
      ...(peerId ? { peerId: String(peerId) } : { groupId: String(groupId) }),
      translationEnabled: Boolean(row?.translation_enabled),
      targetLang: row?.translation_target_lang || 'auto',
    };
  } catch (err: any) {
    if (err?.code === '42703' || err?.code === '42P01') {
      return {
        ...(peerId ? { peerId: String(peerId) } : { groupId: String(groupId) }),
        translationEnabled: false,
        targetLang: 'auto',
      };
    }
    throw err;
  }
};

const upsertConversationTranslationPreference = async (
  currentUserId: number,
  column: 'peer_id' | 'group_id',
  targetId: number,
  translationEnabled: boolean,
  targetLang: string,
) => {
  const insertSql = `
    INSERT INTO conversation_preferences (user_id, ${column}, translation_enabled, translation_target_lang, updated_at)
    VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
    ON CONFLICT (user_id, ${column}) WHERE ${column} IS NOT NULL
    DO UPDATE SET
      translation_enabled = EXCLUDED.translation_enabled,
      translation_target_lang = EXCLUDED.translation_target_lang,
      updated_at = CURRENT_TIMESTAMP
  `;

  try {
    await pool.query(insertSql, [currentUserId, targetId, translationEnabled, targetLang]);
  } catch (err: any) {
    if (err?.code === '42703') {
      throw new AppError(
        httpStatus.INTERNAL_SERVER_ERROR,
        'Translation preference columns are missing. Run database migrations first.',
      );
    }
    const updated = await pool.query(
      `UPDATE conversation_preferences
       SET translation_enabled = $3, translation_target_lang = $4, updated_at = CURRENT_TIMESTAMP
       WHERE user_id = $1 AND ${column} = $2`,
      [currentUserId, targetId, translationEnabled, targetLang],
    );
    if (!updated.rowCount) {
      throw err;
    }
  }
};

const updateTranslationPreference = async (
  payload: TranslationPreferencePayload,
  currentUser?: any,
): Promise<TranslationPreference> => {
  const currentUserId = parseNumericId(currentUser?.id);
  if (!currentUserId) {
    throw new AppError(httpStatus.UNAUTHORIZED, 'Authentication is required');
  }

  const { peerId, groupId } = resolveConversationTarget(payload);
  const targetLang = normalizeTargetLang(payload.targetLang);
  const translationEnabled = Boolean(payload.translationEnabled);

  if (groupId) {
    const membership = await pool.query(
      `SELECT id FROM group_members WHERE group_id = $1 AND user_id = $2 LIMIT 1`,
      [groupId, currentUserId],
    );
    if (!membership.rows.length) {
      throw new AppError(httpStatus.FORBIDDEN, 'You are not a member of this group');
    }
    await upsertConversationTranslationPreference(
      currentUserId,
      'group_id',
      groupId,
      translationEnabled,
      targetLang,
    );
  } else if (peerId) {
    await upsertConversationTranslationPreference(
      currentUserId,
      'peer_id',
      peerId,
      translationEnabled,
      targetLang,
    );
  }

  return {
    ...(peerId ? { peerId: String(peerId) } : { groupId: String(groupId) }),
    translationEnabled,
    targetLang,
  };
};

export const AiTranslationServices = {
  translateMessage,
  getTranslationPreference,
  updateTranslationPreference,
};
