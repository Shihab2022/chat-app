/* eslint-disable @typescript-eslint/no-explicit-any */
import { httpMethod } from "../constants/common";
import { apiHandler } from "./instances";

export interface TranslateMessageRequest {
  text?: string;
  messageId?: string | number;
  targetLang?: string;
}

export interface TranslationPreferenceRequest {
  peerId?: string | number;
  groupId?: string | number;
  translationEnabled?: boolean;
  targetLang?: string;
}

export const translateMessageAPI = async (params: TranslateMessageRequest) => {
  return apiHandler({
    baseURL: import.meta.env.VITE_BASE_API_URL,
    path: "/ai/translate",
    axiosMethod: httpMethod.POST,
    formData: false,
    params,
  });
};

export const getTranslationPreferenceAPI = async (params: {
  peerId?: string | number;
  groupId?: string | number;
}) => {
  return apiHandler({
    baseURL: import.meta.env.VITE_BASE_API_URL,
    path: "/ai/translation-preference",
    axiosMethod: httpMethod.GET,
    formData: false,
    params,
  });
};

export const updateTranslationPreferenceAPI = async (
  params: TranslationPreferenceRequest,
) => {
  return apiHandler({
    baseURL: import.meta.env.VITE_BASE_API_URL,
    path: "/ai/translation-preference",
    axiosMethod: httpMethod.PUT,
    formData: false,
    params,
  });
};

export interface SummarizeConversationRequest {
  peerId?: string | number;
  groupId?: string | number;
  mode?: "unread" | "recent";
  messageIds?: Array<string | number>;
  limit?: number;
  targetLang?: string;
}

export const summarizeConversationAPI = async (
  params: SummarizeConversationRequest,
) => {
  return apiHandler({
    baseURL: import.meta.env.VITE_BASE_API_URL,
    path: "/ai/summarize",
    axiosMethod: httpMethod.POST,
    formData: false,
    params,
  });
};

export type RewriteTone = "casual" | "formal" | "shorter" | "fix_grammar";

export interface RewriteDraftRequest {
  text: string;
  tone: RewriteTone;
}

export const rewriteDraftAPI = async (params: RewriteDraftRequest) => {
  return apiHandler({
    baseURL: import.meta.env.VITE_BASE_API_URL,
    path: "/ai/rewrite",
    axiosMethod: httpMethod.POST,
    formData: false,
    params,
  });
};
