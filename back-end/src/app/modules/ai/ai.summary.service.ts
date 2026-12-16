import httpStatus from 'http-status';
import { Type } from '@google/genai';
import config from '../../config';
import AppError from '../../error/appError';
import { pool } from '../../../utils/pg';
import {
  assertDirectChatAllowed,
  assertGroupMember,
} from '../message/message.services';
import {
  getGeminiClient,
  parseNumericId,
  stripMarkdownJsonFences,
} from './ai.shared';
import { SUPPORTED_LANGUAGES, hasBangla } from './ai.translation.service';
import {
  ConversationSummaryResult,
  SummarizeConversationPayload,
  SummaryActionItem,
} from './ai.interface';

const MAX_MESSAGES_TO_SUMMARIZE = 150;
const DEFAULT_RECENT_LIMIT = 50;
const MESSAGE_NOT_EXPIRED = '(m.expires_at IS NULL OR m.expires_at > NOW())';

interface SummaryMessageRow {
  id: number;
  sender_id: number;
  sender_name: string;
  text: string | null;
  image: string | null;
  file_url: string | null;
  file_name: string | null;
  created_at: Date | string;
}

const formatTranscriptLine = (row: SummaryMessageRow): string | null => {
  const parts: string[] = [];
  const trimmedText = (row.text || '').trim();
  if (trimmedText) {
    parts.push(trimmedText);
  }
  if (row.image) {
    parts.push('[Shared an image]');
  }
  if (row.file_url) {
    parts.push(`[Shared file: ${row.file_name || 'attachment'}]`);
  }
  if (!parts.length) return null;

  const timestamp = new Date(row.created_at);
  const timeLabel = Number.isNaN(timestamp.getTime())
    ? ''
    : timestamp.toISOString().slice(0, 16).replace('T', ' ');
  const sender = row.sender_name || `User ${row.sender_id}`;
  return `[${timeLabel}] ${sender}: ${parts.join(' ')}`;
};

const fetchMessagesForSummary = async ({
  currentUserId,
  peerId,
  groupId,
  requestedMessageIds,
  mode,
  limit,
}: {
  currentUserId: number;
  peerId: number | null;
  groupId: number | null;
  requestedMessageIds: number[];
  mode: 'unread' | 'recent';
  limit: number;
}): Promise<{ rows: SummaryMessageRow[]; scopeUsed: 'unread' | 'recent' }> => {
  const conversationFilter = groupId
    ? 'm.group_id = $1'
    : '((m.sender_id = $1 AND m.receiver_id = $2) OR (m.sender_id = $2 AND m.receiver_id = $1))';
  const baseParams = groupId ? [groupId] : [currentUserId, peerId!];

  if (requestedMessageIds.length > 0) {
    const idParamIndex = baseParams.length + 1;
    const { rows } = await pool.query(
      `
        SELECT m.id, m.sender_id, u.name AS sender_name, m.text, m.image, m.file_url, m.file_name, m.created_at
        FROM messages m
        JOIN users u ON u.id = m.sender_id
        WHERE ${conversationFilter}
          AND m.id = ANY($${idParamIndex}::int[])
          AND COALESCE(m.is_deleted, false) = false
          AND ${MESSAGE_NOT_EXPIRED}
        ORDER BY m.created_at ASC
        LIMIT ${MAX_MESSAGES_TO_SUMMARIZE}
      `,
      [...baseParams, requestedMessageIds],
    );
    return { rows, scopeUsed: 'unread' };
  }

  if (mode === 'unread') {
    if (groupId) {
      const { rows } = await pool.query(
        `
          SELECT m.id, m.sender_id, u.name AS sender_name, m.text, m.image, m.file_url, m.file_name, m.created_at
          FROM messages m
          JOIN users u ON u.id = m.sender_id
          WHERE m.group_id = $1
            AND m.sender_id != $2
            AND COALESCE(m.is_deleted, false) = false
            AND ${MESSAGE_NOT_EXPIRED}
            AND m.created_at > COALESCE(
              (SELECT last_read_at FROM conversation_preferences WHERE user_id = $2 AND group_id = $1 LIMIT 1),
              (SELECT joined_at FROM group_members WHERE group_id = $1 AND user_id = $2 LIMIT 1),
              TIMESTAMP '1970-01-01'
            )
          ORDER BY m.created_at ASC
          LIMIT ${MAX_MESSAGES_TO_SUMMARIZE}
        `,
        [groupId, currentUserId],
      );
      return { rows, scopeUsed: 'unread' };
    }

    const { rows } = await pool.query(
      `
        SELECT m.id, m.sender_id, u.name AS sender_name, m.text, m.image, m.file_url, m.file_name, m.created_at
        FROM messages m
        JOIN users u ON u.id = m.sender_id
        WHERE m.sender_id = $2
          AND m.receiver_id = $1
          AND m.seen = false
          AND COALESCE(m.is_deleted, false) = false
          AND ${MESSAGE_NOT_EXPIRED}
        ORDER BY m.created_at ASC
        LIMIT ${MAX_MESSAGES_TO_SUMMARIZE}
      `,
      [currentUserId, peerId!],
    );
    return { rows, scopeUsed: 'unread' };
  }

  const limitParamIndex = baseParams.length + 1;
  const { rows } = await pool.query(
    `
      SELECT * FROM (
        SELECT m.id, m.sender_id, u.name AS sender_name, m.text, m.image, m.file_url, m.file_name, m.created_at
        FROM messages m
        JOIN users u ON u.id = m.sender_id
        WHERE ${conversationFilter}
          AND COALESCE(m.is_deleted, false) = false
          AND ${MESSAGE_NOT_EXPIRED}
        ORDER BY m.created_at DESC
        LIMIT $${limitParamIndex}
      ) recent_msgs
      ORDER BY recent_msgs.created_at ASC
    `,
    [...baseParams, limit],
  );
  return { rows, scopeUsed: 'recent' };
};

const summarizeConversation = async (
  payload: SummarizeConversationPayload,
  currentUser?: any,
): Promise<ConversationSummaryResult> => {
  const currentUserId = parseNumericId(currentUser?.id);
  if (!currentUserId) {
    throw new AppError(httpStatus.UNAUTHORIZED, 'Authentication is required');
  }

  const peerId = parseNumericId(payload.peerId);
  const groupId = parseNumericId(payload.groupId);
  if ((peerId && groupId) || (!peerId && !groupId)) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'Provide either peerId or groupId to summarize a conversation',
    );
  }

  let conversationTitle = 'Direct Chat';
  if (groupId) {
    await assertGroupMember(groupId, currentUserId);
    const groupRes = await pool.query(
      `SELECT name FROM chat_groups WHERE id = $1 LIMIT 1`,
      [groupId],
    );
    conversationTitle = groupRes.rows[0]?.name || 'Group Chat';
  } else if (peerId) {
    await assertDirectChatAllowed(currentUserId, peerId);
    const peerRes = await pool.query(
      `SELECT name FROM users WHERE id = $1 LIMIT 1`,
      [peerId],
    );
    conversationTitle = peerRes.rows[0]?.name || 'Direct Chat';
  }

  const rawMessageIds = Array.isArray(payload.messageIds) ? payload.messageIds : [];
  const requestedMessageIds = rawMessageIds
    .map(parseNumericId)
    .filter((id): id is number => id !== null)
    .slice(0, MAX_MESSAGES_TO_SUMMARIZE);

  const requestedMode: 'unread' | 'recent' =
    payload.mode === 'unread' || requestedMessageIds.length > 0 ? 'unread' : 'recent';
  const rawLimit = Number(payload.limit);
  const limit = Number.isFinite(rawLimit)
    ? Math.max(5, Math.min(MAX_MESSAGES_TO_SUMMARIZE, Math.floor(rawLimit)))
    : DEFAULT_RECENT_LIMIT;

  const { rows, scopeUsed } = await fetchMessagesForSummary({
    currentUserId,
    peerId,
    groupId,
    requestedMessageIds,
    mode: requestedMode,
    limit,
  });

  const transcriptLines = rows
    .map(formatTranscriptLine)
    .filter((line): line is string => Boolean(line));

  if (!transcriptLines.length) {
    return {
      headline:
        scopeUsed === 'unread'
          ? 'You are all caught up! No unread messages to summarize.'
          : 'No messages found in this conversation yet.',
      bulletPoints: [],
      actionItems: [],
      participants: [],
      messageCount: 0,
      scope: scopeUsed,
      timeRange: { from: null, to: null },
      model: config.gemini.model,
    };
  }

  const requestedLang = String(payload.targetLang || 'auto').trim().toLowerCase();
  const transcriptText = transcriptLines.join('\n');
  const outputLanguageName =
    requestedLang !== 'auto' && SUPPORTED_LANGUAGES[requestedLang]
      ? SUPPORTED_LANGUAGES[requestedLang]
      : hasBangla(transcriptText)
      ? 'English (or Bangla if clearly more natural, keeping Bangla names/terms clear)'
      : 'English';

  const ai = getGeminiClient();
  const prompt = [
    `You are an AI chat assistant creating a "Catch Me Up" summary for a ${
      groupId ? `group chat named "${conversationTitle}"` : `1:1 conversation with "${conversationTitle}"`
    }.`,
    `Output language: ${outputLanguageName}.`,
    'Analyze the chronological chat transcript below and produce a concise, accurate summary.',
    'Rules:',
    '- Ground every bullet point and action item strictly in the provided messages. Never invent facts.',
    '- "headline": 1 clear sentence summarizing the main theme or outcome.',
    '- "bulletPoints": 2 to 6 concise bullet points highlighting key topics, decisions, answers, and updates.',
    '- "actionItems": concrete tasks, follow-ups, or promises mentioned (each with "task" and "owner" name if identifiable, else "Unassigned"). Return [] if none exist.',
    '- "participants": distinct names of people who sent messages in this slice.',
    '',
    'Transcript:',
    transcriptText,
  ].join('\n');

  const response = await ai.models.generateContent({
    model: config.gemini.model,
    contents: prompt,
    config: {
      temperature: 0.2,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          headline: { type: Type.STRING },
          bulletPoints: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          actionItems: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                task: { type: Type.STRING },
                owner: { type: Type.STRING },
              },
              required: ['task', 'owner'],
            },
          },
          participants: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ['headline', 'bulletPoints', 'actionItems', 'participants'],
      },
    },
  });

  const raw = response.text || '';
  if (!raw.trim()) {
    throw new AppError(httpStatus.BAD_GATEWAY, 'Gemini returned an empty summary response');
  }

  let parsed: any;
  try {
    parsed = JSON.parse(stripMarkdownJsonFences(raw));
  } catch {
    throw new AppError(httpStatus.BAD_GATEWAY, 'Gemini summary response could not be parsed');
  }

  const bulletPoints = Array.isArray(parsed?.bulletPoints)
    ? parsed.bulletPoints.map((b: unknown) => String(b || '').trim()).filter(Boolean)
    : [];
  const actionItems: SummaryActionItem[] = Array.isArray(parsed?.actionItems)
    ? parsed.actionItems
        .map((item: any) => ({
          task: String(item?.task || '').trim(),
          owner: String(item?.owner || '').trim() || undefined,
        }))
        .filter((item: SummaryActionItem) => Boolean(item.task))
    : [];
  const participants = Array.isArray(parsed?.participants)
    ? parsed.participants.map((p: unknown) => String(p || '').trim()).filter(Boolean)
    : Array.from(new Set(rows.map((r) => r.sender_name).filter(Boolean)));

  const firstRow = rows[0];
  const lastRow = rows[rows.length - 1];
  const firstTimestamp = firstRow?.created_at
    ? new Date(firstRow.created_at).toISOString()
    : null;
  const lastTimestamp = lastRow?.created_at
    ? new Date(lastRow.created_at).toISOString()
    : null;

  return {
    headline: String(parsed?.headline || '').trim() || 'Conversation summary ready.',
    bulletPoints,
    actionItems,
    participants,
    messageCount: rows.length,
    scope: scopeUsed,
    timeRange: {
      from: firstTimestamp,
      to: lastTimestamp,
    },
    model: config.gemini.model,
  };
};

export const AiSummaryServices = {
  summarizeConversation,
};
