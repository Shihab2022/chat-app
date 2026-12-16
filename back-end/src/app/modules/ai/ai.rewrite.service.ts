import httpStatus from 'http-status';
import { Type } from '@google/genai';
import config from '../../config';
import AppError from '../../error/appError';
import {
  getGeminiClient,
  parseNumericId,
  stripMarkdownJsonFences,
} from './ai.shared';
import {
  RewriteDraftPayload,
  RewriteDraftResult,
  RewriteTone,
} from './ai.interface';

const TONE_INSTRUCTIONS: Record<RewriteTone, string> = {
  casual:
    'Rewrite the message draft in a warm, friendly, relaxed casual tone suitable for chatting.',
  formal:
    'Rewrite the message draft in a polite, clear, professional, and formal tone.',
  shorter:
    'Rewrite the message draft to be noticeably shorter, crisp, and concise without losing its core meaning.',
  fix_grammar:
    'Fix all spelling, grammar, punctuation, and capitalization issues while preserving the original tone and meaning.',
};

const normalizeTone = (rawTone?: string): RewriteTone => {
  const normalized = String(rawTone || '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');

  if (
    normalized === 'casual' ||
    normalized === 'formal' ||
    normalized === 'shorter' ||
    normalized === 'fix_grammar'
  ) {
    return normalized;
  }

  throw new AppError(
    httpStatus.BAD_REQUEST,
    'Tone must be one of: casual, formal, shorter, fix_grammar',
  );
};

const rewriteDraft = async (
  payload: RewriteDraftPayload,
  currentUser?: any,
): Promise<RewriteDraftResult> => {
  const currentUserId = parseNumericId(currentUser?.id);
  if (!currentUserId) {
    throw new AppError(httpStatus.UNAUTHORIZED, 'Authentication is required');
  }

  const text = String(payload.text || '').trim();
  if (!text) {
    throw new AppError(httpStatus.BAD_REQUEST, 'Message draft text is required');
  }
  if (text.length > 4000) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'Message draft exceeds maximum length (4000 chars)',
    );
  }

  const tone = normalizeTone(payload.tone);
  const ai = getGeminiClient();

  const prompt = [
    TONE_INSTRUCTIONS[tone],
    'Rules:',
    '- Keep the same language as the original draft (for example, English or Bangla).',
    '- Preserve URLs, @mentions, numbers, and emojis where appropriate.',
    '- Return only a single ready-to-send message in the JSON field "rewrittenText", with no explanations or surrounding quotes.',
    '',
    `Draft:\n${text}`,
  ].join('\n');

  const response = await ai.models.generateContent({
    model: config.gemini.model,
    contents: prompt,
    config: {
      temperature: tone === 'fix_grammar' ? 0.1 : 0.4,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          rewrittenText: { type: Type.STRING },
        },
        required: ['rewrittenText'],
      },
    },
  });

  const raw = response.text || '';
  if (!raw.trim()) {
    throw new AppError(httpStatus.BAD_GATEWAY, 'Gemini returned an empty rewrite response');
  }

  let parsed: any;
  try {
    parsed = JSON.parse(stripMarkdownJsonFences(raw));
  } catch {
    throw new AppError(httpStatus.BAD_GATEWAY, 'Gemini rewrite response could not be parsed');
  }

  const rewrittenText = String(parsed?.rewrittenText || '').trim();
  if (!rewrittenText) {
    throw new AppError(httpStatus.BAD_GATEWAY, 'Gemini rewrite result was empty');
  }

  return {
    rewrittenText,
    tone,
    model: config.gemini.model,
  };
};

export const AiRewriteServices = {
  rewriteDraft,
};
