/* ─────────────────────────────────────────────────────────────
 * Chatty marketing design tokens.
 * Single source of truth for the landing page palette so every
 * section (Hero, Features, Dashboard showcase, CTA, Footer…)
 * shares the same modern violet → cyan brand gradients.
 * ───────────────────────────────────────────────────────────── */

export const COLORS = {
  primary: "#7C4DFF",
  primaryLight: "#A78BFA",
  primaryDark: "#6C3CE9",
  secondary: "#00E5FF",
  secondaryDark: "#00B8D4",
  accent: "#FF4081",
  success: "#10B981",
  warning: "#F59E0B",
  bgDefault: "#060913",
  bgDeep: "#03050C",
  bgSurface: "rgba(12, 18, 36, 0.68)",
  bgPaper: "rgba(255, 255, 255, 0.04)",
  textPrimary: "#F8FAFC",
  textSecondary: "#94A3B8",
};

/** Light-mode landing palette (porcelain canvas + slate contrast). */
export const LIGHT_COLORS = {
  primary: "#6D28D9",
  primaryLight: "#7C4DFF",
  primaryDark: "#5B21B6",
  secondary: "#0284C7",
  secondaryDark: "#0369A1",
  accent: "#DB2777",
  success: "#059669",
  warning: "#D97706",
  bgDefault: "#F8FAFF",
  bgDeep: "#EEF2FF",
  bgSurface: "rgba(255, 255, 255, 0.78)",
  bgPaper: "rgba(255, 255, 255, 0.72)",
  textPrimary: "#0F172A",
  textSecondary: "#475569",
  borderSubtle: "rgba(15, 23, 42, 0.08)",
};

/** Brand gradient presets used across buttons, badges and text. */
export const GRADIENTS = {
  brand: "linear-gradient(135deg, #7C4DFF 0%, #00E5FF 100%)",
  brandReverse: "linear-gradient(135deg, #00E5FF 0%, #7C4DFF 100%)",
  violet: "linear-gradient(135deg, #7C4DFF 0%, #A855F7 100%)",
  cyan: "linear-gradient(135deg, #0EA5E9 0%, #00E5FF 100%)",
  pink: "linear-gradient(135deg, #FF4081 0%, #A855F7 100%)",
  emerald: "linear-gradient(135deg, #10B981 0%, #00E5FF 100%)",
  amber: "linear-gradient(135deg, #F59E0B 0%, #FF4081 100%)",
  indigo: "linear-gradient(135deg, #6366F1 0%, #7C4DFF 100%)",
  surface:
    "linear-gradient(160deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.015) 100%)",
  mesh: `
    radial-gradient(ellipse 80% 50% at 50% -10%, rgba(124, 77, 255, 0.24) 0%, transparent 65%),
    radial-gradient(circle at 12% 18%, rgba(99, 102, 241, 0.18) 0%, transparent 45%),
    radial-gradient(circle at 88% 14%, rgba(0, 229, 255, 0.14) 0%, transparent 42%),
    radial-gradient(circle at 50% 95%, rgba(255, 64, 129, 0.10) 0%, transparent 50%)
  `,
};

/** Gradient-filled text (used for headline accents). */
export const gradientTextStyle = {
  background: GRADIENTS.brand,
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
  backgroundClip: "text",
  display: "inline-block",
};

export const glassStyle = {
  background:
    "linear-gradient(155deg, rgba(17, 24, 45, 0.72) 0%, rgba(9, 14, 28, 0.58) 100%)",
  backdropFilter: "blur(22px) saturate(150%)",
  WebkitBackdropFilter: "blur(22px) saturate(150%)",
  border: "1px solid rgba(255, 255, 255, 0.1)",
  boxShadow:
    "0 12px 40px -8px rgba(2, 6, 23, 0.65), inset 0 1px 0 0 rgba(255, 255, 255, 0.08)",
  borderRadius: "20px",
};

/** Deep obsidian canvas with subtle studio mesh gradient. */
export const patternBackgroundStyle = {
  backgroundColor: COLORS.bgDefault,
  backgroundImage: `
    radial-gradient(ellipse 90% 60% at 50% 0%, rgba(124, 77, 255, 0.14) 0%, transparent 60%),
    linear-gradient(180deg, ${COLORS.bgDefault} 0%, #080E1E 48%, ${COLORS.bgDeep} 100%)
  `,
};

/** Frosted porcelain glass card preset for light home mode. */
export const lightGlassStyle = {
  background:
    "linear-gradient(155deg, rgba(255, 255, 255, 0.88) 0%, rgba(248, 250, 255, 0.74) 100%)",
  backdropFilter: "blur(22px) saturate(160%)",
  WebkitBackdropFilter: "blur(22px) saturate(160%)",
  border: "1px solid rgba(15, 23, 42, 0.08)",
  boxShadow:
    "0 16px 40px -12px rgba(15, 23, 42, 0.09), inset 0 1px 0 0 rgba(255, 255, 255, 0.9)",
  borderRadius: "20px",
};

/** Luminous porcelain-aurora canvas for light home mode. */
export const lightPatternBackgroundStyle = {
  backgroundColor: LIGHT_COLORS.bgDefault,
  backgroundImage: `
    radial-gradient(ellipse 90% 55% at 50% 0%, rgba(124, 77, 255, 0.09) 0%, rgba(14, 165, 233, 0.05) 45%, transparent 72%),
    linear-gradient(180deg, ${LIGHT_COLORS.bgDefault} 0%, #F3F6FF 50%, ${LIGHT_COLORS.bgDeep} 100%)
  `,
};

// Light chat wallpaper (WhatsApp-inspired beige with subtle pattern)
export const chatPatternBackgroundStyle = {
  backgroundColor: "#EFEAE2",
  backgroundImage: `
    radial-gradient(circle at 18% 22%, rgba(0, 102, 204, 0.045) 0%, transparent 40%),
    radial-gradient(circle at 80% 72%, rgba(0, 168, 132, 0.04) 0%, transparent 38%),
    linear-gradient(rgba(17, 27, 33, 0.025) 1px, transparent 1px),
    linear-gradient(90deg, rgba(17, 27, 33, 0.025) 1px, transparent 1px)
  `,
  backgroundSize: "100% 100%, 100% 100%, 28px 28px, 28px 28px",
  backgroundPosition: "0 0, 0 0, -1px -1px, -1px -1px",
};
