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
