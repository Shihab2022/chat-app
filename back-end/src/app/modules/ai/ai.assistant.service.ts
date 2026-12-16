import config from '../../config';
import { pool } from '../../../utils/pg';
import { emitToUser } from '../../../utils/socket';
import { getGeminiClient } from './ai.shared';

export const AI_BOT_EMAIL = 'ai@chatty.bot';
export const AI_BOT_ROLE = 'ai_bot';
export const AI_BOT_NAME = 'Chatty AI';

const AI_MENTION_REGEX = /(?:^|\s)@ai(?=$|\s|[.,!?:;])/i;
const MAX_CONTEXT_MESSAGES = 20;
const MESSAGE_NOT_EXPIRED = '(m.expires_at IS NULL OR m.expires_at > NOW())';

export interface AiBotUserRecord {
  id: number;
  name: string;
  email: string;
  img: string;
  bio: string;
  username: string;
  role: string;
  status: string;
  is_account_verified: boolean;
  is_google_login: boolean;
  created_at: Date;
  updated_at: Date;
}

let cachedBotUser: AiBotUserRecord | null = null;

export const ensureAiBotUser = async (): Promise<AiBotUserRecord> => {
  if (cachedBotUser) return cachedBotUser;

  const existing = await pool.query(
    `SELECT * FROM users WHERE email = $1 LIMIT 1`,
    [AI_BOT_EMAIL],
  );
  if (existing.rows[0]) {
    cachedBotUser = existing.rows[0];
    return cachedBotUser!;
  }

  const inserted = await pool.query(
    `
      INSERT INTO users (name, email, password, status, role, bio, username, is_account_verified)
      VALUES (
        $1,
        $2,
        '$2b$10$aiBotAccountLockedPasswordHash0000000000000000000000',
        'ACTIVE',
        $3,
        'Built-in Gemini AI Assistant · Ask questions, draft messages, or mention @ai in group chats.',
        'ai',
        TRUE
      )
      ON CONFLICT (email) DO UPDATE SET role = EXCLUDED.role
      RETURNING *
    `,
    [AI_BOT_NAME, AI_BOT_EMAIL, AI_BOT_ROLE],
  );

  cachedBotUser = inserted.rows[0];
  return cachedBotUser!;
};

export const isAiBotUserId = async (userId: number | null | undefined): Promise<boolean> => {
  if (!userId) return false;
  const bot = await ensureAiBotUser();
  return Number(bot.id) === Number(userId);
};

export const hasAiMention = (text: string | null | undefined): boolean =>
  AI_MENTION_REGEX.test(text || '');

const stripAiMention = (text: string): string =>
  text.replace(/(?:^|\s)@ai(?=$|\s|[.,!?:;])/gi, ' ').replace(/\s+/g, ' ').trim();

const normalizeEmittedMessage = (row: any) => ({
  ...row,
  id: String(row.id),
  sender_id: String(row.sender_id),
  receiver_id: row.receiver_id,
  receiverId: row.receiver_id ? String(row.receiver_id) : undefined,
  group_id: row.group_id ? String(row.group_id) : undefined,
  reply_id: row.reply_id,
  replyId: row.reply_id ? String(row.reply_id) : undefined,
  is_deleted: Boolean(row.is_deleted),
  isDeleted: Boolean(row.is_deleted),
  reactions: Array.isArray(row.reactions) ? row.reactions : [],
});

const formatContextLine = (row: any, botId: number): string | null => {
  const parts: string[] = [];
  const trimmed = String(row.text || '').trim();
  if (trimmed) parts.push(trimmed);
  if (row.image) parts.push('[Image]');
  if (row.file_url) parts.push(`[File: ${row.file_name || 'attachment'}]`);
  if (!parts.length) return null;

  const speaker =
    Number(row.sender_id) === botId ? AI_BOT_NAME : row.sender_name || `User ${row.sender_id}`;
  return `${speaker}: ${parts.join(' ')}`;
};

const callGeminiAssistant = async ({
  mode,
  conversationLabel,
  requesterName,
  userPrompt,
  contextLines,
  repliedLine,
}: {
  mode: 'direct' | 'group';
  conversationLabel: string;
  requesterName: string;
  userPrompt: string;
  contextLines: string[];
  repliedLine?: string | null;
}): Promise<string> => {
  const ai = getGeminiClient();

  const systemRole =
    mode === 'group'
      ? `You are ${AI_BOT_NAME}, a helpful built-in AI assistant in the group chat "${conversationLabel}". Members mention @ai to ask questions, draft messages, or reference recent thread context.`
      : `You are ${AI_BOT_NAME}, a built-in AI assistant chatting 1:1 with ${requesterName}. Answer questions clearly, help draft messages when asked, and use prior conversation context naturally.`;

  const promptSections = [
    systemRole,
    'Guidelines:',
    '- Be concise, accurate, and conversational so the reply reads well in a chat bubble.',
    '- When asked to draft a message, provide a ready-to-send draft clearly.',
    '- Respond in the same language the user used (e.g., English or Bangla).',
    '- If referencing recent messages, stay strictly grounded in the provided context.',
  ];

  if (contextLines.length > 0) {
    promptSections.push('', 'Recent Conversation Context:', ...contextLines);
  }
  if (repliedLine) {
    promptSections.push('', `Referenced/Replied Message: ${repliedLine}`);
  }
  promptSections.push('', `${requesterName}'s Request: ${userPrompt}`);

  const response = await ai.models.generateContent({
    model: config.gemini.model,
    contents: promptSections.join('\n'),
    config: {
      temperature: 0.4,
    },
  });

  const replyText = String(response.text || '').trim();
  if (!replyText) {
    throw new Error('Gemini returned an empty assistant response');
  }
  return replyText;
};

const handleDirectAiMessage = async ({
  userId,
  triggerMessageId,
  promptText,
  replyId,
}: {
  userId: number;
  triggerMessageId: number;
  promptText: string;
  replyId?: number | null;
}): Promise<void> => {
  const bot = await ensureAiBotUser();
  const botId = Number(bot.id);
  const trimmedPrompt = (promptText || '').trim();
  if (!trimmedPrompt || Number(userId) === botId) return;

  emitToUser(String(userId), 'userTyping', { sender_id: String(botId) });

  try {
    const [userRes, historyRes, repliedRes] = await Promise.all([
      pool.query(`SELECT name FROM users WHERE id = $1 LIMIT 1`, [userId]),
      pool.query(
        `
          SELECT * FROM (
            SELECT m.id, m.sender_id, u.name AS sender_name, m.text, m.image, m.file_url, m.file_name, m.created_at
            FROM messages m
            JOIN users u ON u.id = m.sender_id
            WHERE ((m.sender_id = $1 AND m.receiver_id = $2)
               OR (m.sender_id = $2 AND m.receiver_id = $1))
              AND m.id != $3
              AND COALESCE(m.is_deleted, false) = false
              AND ${MESSAGE_NOT_EXPIRED}
            ORDER BY m.created_at DESC
            LIMIT ${MAX_CONTEXT_MESSAGES}
          ) recent
          ORDER BY recent.created_at ASC
        `,
        [userId, botId, triggerMessageId],
      ),
      replyId
        ? pool.query(
            `SELECT m.sender_id, u.name AS sender_name, m.text, m.image, m.file_url, m.file_name
             FROM messages m JOIN users u ON u.id = m.sender_id WHERE m.id = $1 LIMIT 1`,
            [replyId],
          )
        : Promise.resolve({ rows: [] }),
    ]);

    const requesterName = userRes.rows[0]?.name || 'User';
    const contextLines = historyRes.rows
      .map((r) => formatContextLine(r, botId))
      .filter((line): line is string => Boolean(line));
    const repliedLine = repliedRes.rows[0]
      ? formatContextLine(repliedRes.rows[0], botId)
      : null;

    let replyText: string;
    try {
      replyText = await callGeminiAssistant({
        mode: 'direct',
        conversationLabel: AI_BOT_NAME,
        requesterName,
        userPrompt: trimmedPrompt,
        contextLines,
        repliedLine,
      });
    } catch (aiError: any) {
      console.error('Direct AI assistant error:', aiError?.message || aiError);
      replyText = config.gemini?.api_key
        ? 'Sorry, I ran into an issue generating a response right now. Please try again in a moment.'
        : 'Gemini AI is not configured yet. Ask the server admin to set GEMINI_API_KEY.';
    }

    const { rows } = await pool.query(
      `
        INSERT INTO messages (sender_id, receiver_id, text, image, reply_id)
        VALUES ($1, $2, $3, '', NULL)
        RETURNING *
      `,
      [botId, userId, replyText],
    );

    const botMessage = normalizeEmittedMessage(rows[0]);
    emitToUser(String(userId), 'newMessage', botMessage);
  } finally {
    emitToUser(String(userId), 'userStopTyping', { sender_id: String(botId) });
  }
};

const handleGroupAiMention = async ({
  groupId,
  senderId,
  triggerMessageId,
  promptText,
}: {
  groupId: number;
  senderId: number;
  triggerMessageId: number;
  promptText: string;
}): Promise<void> => {
  const bot = await ensureAiBotUser();
  const botId = Number(bot.id);
  if (Number(senderId) === botId || !hasAiMention(promptText)) return;

  const cleanPrompt = stripAiMention(promptText) || 'Please help with the recent messages in this chat.';

  try {
    const [groupRes, senderRes, historyRes, membersRes] = await Promise.all([
      pool.query(`SELECT name FROM chat_groups WHERE id = $1 LIMIT 1`, [groupId]),
      pool.query(`SELECT name FROM users WHERE id = $1 LIMIT 1`, [senderId]),
      pool.query(
        `
          SELECT * FROM (
            SELECT m.id, m.sender_id, u.name AS sender_name, m.text, m.image, m.file_url, m.file_name, m.created_at
            FROM messages m
            JOIN users u ON u.id = m.sender_id
            WHERE m.group_id = $1
              AND m.id != $2
              AND COALESCE(m.is_deleted, false) = false
              AND ${MESSAGE_NOT_EXPIRED}
            ORDER BY m.created_at DESC
            LIMIT ${MAX_CONTEXT_MESSAGES}
          ) recent
          ORDER BY recent.created_at ASC
        `,
        [groupId, triggerMessageId],
      ),
      pool.query(`SELECT user_id FROM group_members WHERE group_id = $1`, [groupId]),
    ]);

    const groupName = groupRes.rows[0]?.name || 'Group Chat';
    const requesterName = senderRes.rows[0]?.name || 'Member';
    const contextLines = historyRes.rows
      .map((r) => formatContextLine(r, botId))
      .filter((line): line is string => Boolean(line));

    let replyText: string;
    try {
      replyText = await callGeminiAssistant({
        mode: 'group',
        conversationLabel: groupName,
        requesterName,
        userPrompt: cleanPrompt,
        contextLines,
      });
    } catch (aiError: any) {
      console.error('Group @ai assistant error:', aiError?.message || aiError);
      replyText = config.gemini?.api_key
        ? 'Sorry, I could not process that @ai request right now. Please try again.'
        : 'Gemini AI is not configured yet. Ask the server admin to set GEMINI_API_KEY.';
    }

    const { rows } = await pool.query(
      `
        INSERT INTO messages (sender_id, group_id, text, receiver_id, image, reply_id)
        VALUES ($1, $2, $3, NULL, '', $4)
        RETURNING *
      `,
      [botId, groupId, replyText, triggerMessageId],
    );

    const botMessage = normalizeEmittedMessage(rows[0]);
    for (const member of membersRes.rows) {
      emitToUser(String(member.user_id), 'newGroupMessage', botMessage);
    }
  } catch (err) {
    console.error('Failed to handle group @ai mention:', err);
  }
};

export const AiAssistantServices = {
  ensureAiBotUser,
  isAiBotUserId,
  hasAiMention,
  handleDirectAiMessage,
  handleGroupAiMention,
};
