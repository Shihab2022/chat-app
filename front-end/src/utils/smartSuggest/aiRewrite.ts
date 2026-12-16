import { rewriteDraftAPI, type RewriteTone } from "../../services/ai";

export type { RewriteTone };

export interface RewriteToneOption {
  id: RewriteTone;
  label: string;
  description: string;
}

export const REWRITE_TONES: RewriteToneOption[] = [
  {
    id: "casual",
    label: "Casual",
    description: "Friendly and relaxed",
  },
  {
    id: "formal",
    label: "Formal",
    description: "Polite and professional",
  },
  {
    id: "shorter",
    label: "Shorter",
    description: "Crisp and concise",
  },
  {
    id: "fix_grammar",
    label: "Fix Grammar",
    description: "Correct spelling & grammar",
  },
];

export const getRewriteToneLabel = (tone: RewriteTone): string =>
  REWRITE_TONES.find((item) => item.id === tone)?.label || tone;

export const rewriteMessageDraft = async (
  text: string,
  tone: RewriteTone,
): Promise<{ ok: true; rewrittenText: string } | { ok: false; error: string }> => {
  const trimmed = (text || "").trim();
  if (!trimmed) {
    return { ok: false, error: "Type a message first to rewrite it" };
  }

  try {
    const res = await rewriteDraftAPI({ text: trimmed, tone });
    if (res?.success && res.data?.rewrittenText) {
      return { ok: true, rewrittenText: String(res.data.rewrittenText).trim() };
    }
    return {
      ok: false,
      error: res?.message || "Failed to rewrite draft with Gemini AI",
    };
  } catch {
    return { ok: false, error: "Failed to rewrite draft with Gemini AI" };
  }
};
