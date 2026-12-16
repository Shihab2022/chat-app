export type SupportedTranslationLang =
  | 'auto'
  | 'en'
  | 'bn'
  | 'es'
  | 'fr'
  | 'de'
  | 'hi'
  | 'ar'
  | 'ja'
  | 'ko'
  | 'zh'
  | 'pt'
  | 'ru';

export interface TranslateMessagePayload {
  text?: string;
  messageId?: string | number;
  targetLang?: string;
}

export interface TranslationResult {
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  cached: boolean;
  messageId?: string;
}

export interface TranslationPreferencePayload {
  peerId?: string | number;
  groupId?: string | number;
  translationEnabled?: boolean;
  targetLang?: string;
}

export interface TranslationPreference {
  peerId?: string;
  groupId?: string;
  translationEnabled: boolean;
  targetLang: string;
}

export interface SummarizeConversationPayload {
  peerId?: string | number;
  groupId?: string | number;
  mode?: 'unread' | 'recent';
  messageIds?: Array<string | number>;
  limit?: number;
  targetLang?: string;
}

export interface SummaryActionItem {
  task: string;
  owner?: string;
}

export interface ConversationSummaryResult {
  headline: string;
  bulletPoints: string[];
  actionItems: SummaryActionItem[];
  participants: string[];
  messageCount: number;
  scope: 'unread' | 'recent';
  timeRange: {
    from: string | null;
    to: string | null;
  };
  model: string;
}

export type RewriteTone = 'casual' | 'formal' | 'shorter' | 'fix_grammar';

export interface RewriteDraftPayload {
  text?: string;
  tone?: string;
}

export interface RewriteDraftResult {
  rewrittenText: string;
  tone: RewriteTone;
  model: string;
}
