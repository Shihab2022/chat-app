import { Dispatch } from "@reduxjs/toolkit";
import { hasBangla } from "./smartSuggest/textUtils";
import { translateMessageAPI } from "../services/ai";
import {
  SET_ACTIVE_MESSAGE_TRANSLATION,
  SET_MESSAGE_TRANSLATION_ERROR,
  SET_MESSAGE_TRANSLATION_LOADING,
  SET_MESSAGE_TRANSLATION_SUCCESS,
} from "../redux/features/chat/conversationSlice";
import { MessageTranslation, TUser } from "../types";

export const TRANSLATION_LANGUAGES = [
  { code: "auto", label: "Auto (English ↔ Bangla)", shortLabel: "Auto" },
  { code: "en", label: "English", shortLabel: "EN" },
  { code: "bn", label: "Bangla (বাংলা)", shortLabel: "BN" },
  { code: "es", label: "Spanish (Español)", shortLabel: "ES" },
  { code: "fr", label: "French (Français)", shortLabel: "FR" },
  { code: "de", label: "German (Deutsch)", shortLabel: "DE" },
  { code: "hi", label: "Hindi (हिन्दी)", shortLabel: "HI" },
  { code: "ar", label: "Arabic (العربية)", shortLabel: "AR" },
  { code: "ja", label: "Japanese (日本語)", shortLabel: "JA" },
  { code: "ko", label: "Korean (한국어)", shortLabel: "KO" },
  { code: "zh", label: "Chinese (中文)", shortLabel: "ZH" },
  { code: "pt", label: "Portuguese (Português)", shortLabel: "PT" },
  { code: "ru", label: "Russian (Русский)", shortLabel: "RU" },
  { code: "it", label: "Italian (Italiano)", shortLabel: "IT" },
  { code: "tr", label: "Turkish (Türkçe)", shortLabel: "TR" },
  { code: "ur", label: "Urdu (اردو)", shortLabel: "UR" },
  { code: "id", label: "Indonesian (Bahasa)", shortLabel: "ID" },
  { code: "vi", label: "Vietnamese (Tiếng Việt)", shortLabel: "VI" },
  { code: "th", label: "Thai (ไทย)", shortLabel: "TH" },
  { code: "nl", label: "Dutch (Nederlands)", shortLabel: "NL" },
  { code: "pl", label: "Polish (Polski)", shortLabel: "PL" },
] as const;

export const getLanguageLabel = (code?: string): string => {
  const normalized = String(code || "").toLowerCase();
  const found = TRANSLATION_LANGUAGES.find((item) => item.code === normalized);
  return found ? found.label : normalized.toUpperCase() || "Auto";
};

export const getLanguageShortLabel = (code?: string): string => {
  const normalized = String(code || "").toLowerCase();
  const found = TRANSLATION_LANGUAGES.find((item) => item.code === normalized);
  return found ? found.shortLabel : normalized.toUpperCase() || "?";
};

/**
 * Complement `hasBangla` detection in textUtils.ts:
 * When the conversation preference is `auto`, Bangla messages translate to English
 * and non-Bangla messages translate to Bangla.
 */
export const resolveEffectiveTargetLang = (
  text: string,
  preferredTargetLang = "auto",
): string => {
  const normalized = String(preferredTargetLang || "auto").toLowerCase();
  if (normalized !== "auto") return normalized;
  return hasBangla(text) ? "en" : "bn";
};

export const getConversationPrefKey = (
  conversationId?: string | number,
  isGroup?: boolean,
): string => {
  if (!conversationId) return "";
  return `${isGroup ? "group" : "peer"}:${String(conversationId)}`;
};

// Lightweight concurrency-limited queue so enabling auto-translate on a busy
// conversation translates messages smoothly without bursting the Gemini API.
const MAX_CONCURRENT_TRANSLATIONS = 3;
let activeTranslationCount = 0;
const inFlightKeys = new Set<string>();
const pendingQueue: Array<() => Promise<void>> = [];

const pumpQueue = () => {
  while (
    activeTranslationCount < MAX_CONCURRENT_TRANSLATIONS &&
    pendingQueue.length > 0
  ) {
    const task = pendingQueue.shift();
    if (!task) continue;
    activeTranslationCount += 1;
    task().finally(() => {
      activeTranslationCount -= 1;
      pumpQueue();
    });
  }
};

export const requestMessageTranslation = async ({
  dispatch,
  messageId,
  text,
  preferredTargetLang = "auto",
}: {
  dispatch: Dispatch;
  messageId: string;
  text: string;
  preferredTargetLang?: string;
}): Promise<boolean> => {
  const trimmed = (text || "").trim();
  if (!trimmed || !messageId || String(messageId).startsWith("local-")) {
    return false;
  }

  const targetLang = resolveEffectiveTargetLang(trimmed, preferredTargetLang);
  const flightKey = `${messageId}:${targetLang}`;
  if (inFlightKeys.has(flightKey)) {
    return false;
  }

  inFlightKeys.add(flightKey);
  dispatch(SET_MESSAGE_TRANSLATION_LOADING({ messageId, targetLang }));

  return new Promise<boolean>((resolve) => {
    pendingQueue.push(async () => {
      try {
        const res = await translateMessageAPI({
          messageId,
          text: trimmed,
          targetLang,
        });
        if (res?.success && res.data?.translatedText) {
          dispatch(
            SET_MESSAGE_TRANSLATION_SUCCESS({
              messageId,
              targetLang: res.data.targetLang || targetLang,
              sourceLang:
                res.data.sourceLang || (hasBangla(trimmed) ? "bn" : "en"),
              translatedText: res.data.translatedText,
              cached: res.data.cached,
            }),
          );
          resolve(true);
        } else {
          dispatch(
            SET_MESSAGE_TRANSLATION_ERROR({
              messageId,
              targetLang,
              error: res?.message || "Translation unavailable",
            }),
          );
          resolve(false);
        }
      } catch (error) {
        dispatch(
          SET_MESSAGE_TRANSLATION_ERROR({
            messageId,
            targetLang,
            error: "Failed to translate message",
          }),
        );
        resolve(false);
      } finally {
        inFlightKeys.delete(flightKey);
      }
    });
    pumpQueue();
  });
};

export const toggleOrTranslateMessage = ({
  dispatch,
  messageId,
  text,
  receiverId,
  allUsers,
  conversationTranslationPrefs,
  translationsByMessage,
  activeTranslationByMessage,
  defaultTranslationLang = "auto",
}: {
  dispatch: Dispatch;
  messageId: string;
  text: string;
  receiverId: string;
  allUsers: TUser[];
  conversationTranslationPrefs: Record<
    string,
    { translationEnabled: boolean; targetLang: string }
  >;
  translationsByMessage: Record<string, Record<string, MessageTranslation>>;
  activeTranslationByMessage: Record<string, string | null>;
  defaultTranslationLang?: string;
}) => {
  const trimmed = (text || "").trim();
  const id = String(messageId || "");
  if (!trimmed || !id || id.startsWith("local-")) return;

  const activeChat = allUsers.find(
    (u: TUser) => String(u.id) === String(receiverId),
  );
  const prefKey = getConversationPrefKey(
    receiverId,
    Boolean(activeChat?.isGroup),
  );
  const convLang =
    conversationTranslationPrefs[prefKey]?.targetLang ||
    activeChat?.translationTargetLang ||
    "auto";
  const preferredTargetLang =
    convLang !== "auto" ? convLang : defaultTranslationLang || "auto";
  const targetLang = resolveEffectiveTargetLang(trimmed, preferredTargetLang);
  const activeLang = activeTranslationByMessage[id];
  const cached = translationsByMessage[id]?.[targetLang];

  if (activeLang === targetLang && cached?.translatedText) {
    dispatch(
      SET_ACTIVE_MESSAGE_TRANSLATION({ messageId: id, targetLang: null }),
    );
    return;
  }

  if (cached?.translatedText) {
    dispatch(SET_ACTIVE_MESSAGE_TRANSLATION({ messageId: id, targetLang }));
    return;
  }

  void requestMessageTranslation({
    dispatch,
    messageId: id,
    text: trimmed,
    preferredTargetLang,
  });
};
