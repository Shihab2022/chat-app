import React, { useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Chip,
  Container,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { motion, AnimatePresence } from "framer-motion";
import TranslateRoundedIcon from "@mui/icons-material/TranslateRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import SmartToyRoundedIcon from "@mui/icons-material/SmartToyRounded";
import AutoFixHighRoundedIcon from "@mui/icons-material/AutoFixHighRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import TaskAltRoundedIcon from "@mui/icons-material/TaskAltRounded";
import { useNavigate } from "react-router-dom";

import { SectionTitle } from "../../components/SectionTitle";
import {
  COLORS,
  GRADIENTS,
  LIGHT_COLORS,
  glassStyle,
  lightGlassStyle,
} from "../../styles";
import { useHomeTheme } from "./HomeThemeContext";
import { tokenKey } from "../../constants/common";

type AiFeatureId = "translation" | "summarizer" | "assistant" | "rewrite";

interface AiFeatureItem {
  id: AiFeatureId;
  title: string;
  tag: string;
  whereToFind: string;
  shortDesc: string;
  detailDesc: string;
  accentColor: string;
  icon: React.ReactNode;
  highlights: string[];
}

const AI_FEATURES: AiFeatureItem[] = [
  {
    id: "translation",
    title: "Real-Time Message Translation",
    tag: "EN ↔ BN Default · 20+ Languages",
    whereToFind: "Settings, Chat Header, Bubbles & Composer",
    shortDesc:
      "Defaults to smart English ↔ Bangla, or switch to any language globally or per chat so every message displays in your chosen language.",
    detailDesc:
      "Break language barriers in 1:1 and group chats. Auto mode handles English ↔ Bangla out of the box, and selecting any language—such as Spanish, French, Hindi, Arabic, or Japanese—automatically displays thread messages in that language.",
    accentColor: "#00E5FF",
    icon: <TranslateRoundedIcon sx={{ fontSize: 22 }} />,
    highlights: [
      "English ↔ Bangla is the smart default, with 20+ languages selectable globally or per chat.",
      "Selecting a language automatically translates conversation messages into that language.",
      "Translate any message bubble or outgoing composer draft on demand with 1-click Undo.",
    ],
  },
  {
    id: "summarizer",
    title: 'AI Chat Summarizer ("Catch Me Up")',
    tag: "Unread & Long Threads",
    whereToFind: 'Chat Header "Catch Me Up" Button & Banner',
    shortDesc:
      "Turn busy group chats or long unread 1:1 threads into a quick TL;DR, key bullet points, and clear action items.",
    detailDesc:
      "Coming back to dozens of unread messages? Catch Me Up scans your unread messages (or the last 50–100 messages) and distills decisions, updates, and follow-up tasks so you never miss what matters.",
    accentColor: "#7C4DFF",
    icon: <AutoAwesomeRoundedIcon sx={{ fontSize: 22 }} />,
    highlights: [
      "Automatically detects unread messages when you open any 1:1 or group conversation.",
      "Outputs a concise TL;DR headline, key takeaways, participants, and owner-tagged action items.",
      "Switch between Unread, Last 50, or Last 100 messages in English, Bangla, or Auto mode.",
    ],
  },
  {
    id: "assistant",
    title: "In-Chat AI Assistant (@ai & Bot)",
    tag: "Direct Bot & Group @ai",
    whereToFind: "Chatty AI Contact or @ai in Any Group",
    shortDesc:
      "Chat 1:1 with Chatty AI anytime or tag @ai inside group conversations to answer questions and draft replies.",
    detailDesc:
      "Your built-in AI teammate lives right inside your Chats list—no extra setup or friend request required. Mention @ai in a group chat to reference recent thread context, or message Chatty AI directly.",
    accentColor: "#FF4081",
    icon: <SmartToyRoundedIcon sx={{ fontSize: 22 }} />,
    highlights: [
      "Always-online Chatty AI contact in your sidebar with live typing indicators.",
      "Tag @ai in any group chat to answer questions using recent conversation history.",
      "Replies thread directly back to your @ai message so everyone stays in sync.",
    ],
  },
  {
    id: "rewrite",
    title: "AI Rewrite & Tone Changer",
    tag: "Casual · Formal · Shorter · Grammar",
    whereToFind: "Message Composer & Smart Suggestions",
    shortDesc:
      "Polish rough message drafts into Casual, Formal, Shorter, or grammar-fixed versions before hitting send.",
    detailDesc:
      "Enhancing Chatty's instant spelling, grammar, and word-completion suggestions, the AI Tone Changer lets you preview and apply polished rewrites in one click while keeping your original meaning intact.",
    accentColor: "#10B981",
    icon: <AutoFixHighRoundedIcon sx={{ fontSize: 22 }} />,
    highlights: [
      "Choose from Casual, Formal, Shorter, or Fix Grammar right from the composer or popup.",
      "Preview the rewritten draft side-by-side before applying it to your message box.",
      "1-click Undo restores your original draft anytime, alongside Bangla-safe typing hints.",
    ],
  },
];

const REWRITE_PREVIEW_SAMPLES: Record<
  "casual" | "formal" | "shorter" | "fix_grammar",
  { label: string; text: string }
> = {
  casual: {
    label: "Casual",
    text: "Hey! Could you send over that report when you get a sec? Thanks!",
  },
  formal: {
    label: "Formal",
    text: "Hello, could you please share the report at your earliest convenience? Thank you.",
  },
  shorter: {
    label: "Shorter",
    text: "Please send the report when ready. Thanks!",
  },
  fix_grammar: {
    label: "Fix Grammar",
    text: "Hey, please send me the report as soon as possible. Thanks!",
  },
};

export const AIFeaturesShowcase: React.FC = () => {
  const { isLight } = useHomeTheme();
  const navigate = useNavigate();

  const [selectedId, setSelectedId] = useState<AiFeatureId>("translation");
  const [translationDir, setTranslationDir] = useState<"bn_en" | "en_bn" | "en_es">("bn_en");
  const [assistantMode, setAssistantMode] = useState<"group" | "direct">("group");
  const [rewriteTone, setRewriteTone] = useState<
    "casual" | "formal" | "shorter" | "fix_grammar"
  >("formal");

  const activeFeature =
    AI_FEATURES.find((item) => item.id === selectedId) || AI_FEATURES[0];

  const cardTextPrimary = isLight ? LIGHT_COLORS.textPrimary : "#FFFFFF";
  const cardTextSecondary = isLight
    ? LIGHT_COLORS.textSecondary
    : COLORS.textSecondary;
  const subtleSurface = isLight
    ? "rgba(15, 23, 42, 0.04)"
    : "rgba(255, 255, 255, 0.04)";
  const subtleBorder = isLight
    ? "rgba(15, 23, 42, 0.09)"
    : "rgba(255, 255, 255, 0.09)";

  const handleTryInChatty = () => {
    const isLoggedIn = Boolean(localStorage.getItem(tokenKey));
    navigate(isLoggedIn ? "/chat" : "/register");
  };

  const renderInteractivePreview = () => {
    if (selectedId === "translation") {
      const sampleMap = {
        bn_en: {
          badge: "Default: Auto (EN ↔ BN)",
          arrow: "BN → EN",
          source: "আজকের ডিজাইন রিভিউ কি বিকাল ৫টায় শুরু হবে?",
          target: "Will today's design review start at 5 PM?",
        },
        en_bn: {
          badge: "Default: Auto (EN ↔ BN)",
          arrow: "EN → BN",
          source: "Hey team, let's finalize the release notes before 5 PM today!",
          target: "হ্যালো টিম, চলুন আজ বিকাল ৫টার আগে রিলিজ নোটস চূড়ান্ত করি!",
        },
        en_es: {
          badge: "Selected: Spanish (ES)",
          arrow: "EN → ES",
          source: "Hey team, let's finalize the release notes before 5 PM today!",
          target: "¡Hola equipo, finalicemos las notas de la versión antes de las 5 PM hoy!",
        },
      }[translationDir];

      return (
        <Stack spacing={1.5}>
          <Stack
            direction="row"
            sx={{
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 1,
            }}
          >
            <Chip
              size="small"
              icon={<TranslateRoundedIcon sx={{ fontSize: 14 }} />}
              label={sampleMap.badge}
              sx={{
                fontSize: "0.7rem",
                fontWeight: 700,
                backgroundColor: alpha(activeFeature.accentColor, 0.14),
                color: isLight ? LIGHT_COLORS.secondaryDark : activeFeature.accentColor,
                border: `1px solid ${alpha(activeFeature.accentColor, 0.3)}`,
              }}
            />
            <Stack direction="row" spacing={0.75}>
              {[
                { key: "bn_en" as const, label: "BN → EN" },
                { key: "en_bn" as const, label: "EN → BN" },
                { key: "en_es" as const, label: "EN → ES" },
              ].map((opt) => {
                const active = translationDir === opt.key;
                return (
                  <Chip
                    key={opt.key}
                    label={opt.label}
                    size="small"
                    clickable
                    onClick={() => setTranslationDir(opt.key)}
                    variant={active ? "filled" : "outlined"}
                    sx={{
                      fontSize: "0.68rem",
                      fontWeight: 700,
                      backgroundColor: active
                        ? alpha(activeFeature.accentColor, 0.2)
                        : "transparent",
                      color: active
                        ? isLight
                          ? LIGHT_COLORS.secondaryDark
                          : activeFeature.accentColor
                        : cardTextSecondary,
                      borderColor: subtleBorder,
                    }}
                  />
                );
              })}
            </Stack>
          </Stack>

          <Box
            sx={{
              p: 1.75,
              borderRadius: "14px",
              backgroundColor: subtleSurface,
              border: `1px solid ${subtleBorder}`,
              maxWidth: "92%",
            }}
          >
            <Typography
              variant="body2"
              sx={{ color: cardTextPrimary, fontWeight: 500, mb: 1 }}
            >
              {sampleMap.source}
            </Typography>
            <Box
              sx={{
                pt: 0.9,
                borderTop: `1px solid ${subtleBorder}`,
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                  fontWeight: 700,
                  color: isLight ? LIGHT_COLORS.primary : COLORS.primaryLight,
                  mb: 0.3,
                }}
              >
                <TranslateRoundedIcon sx={{ fontSize: 13 }} />
                {sampleMap.arrow}
              </Typography>
              <Typography variant="body2" sx={{ color: cardTextSecondary }}>
                {sampleMap.target}
              </Typography>
            </Box>
          </Box>
        </Stack>
      );
    }

    if (selectedId === "summarizer") {
      return (
        <Stack spacing={1.25}>
          <Box
            sx={{
              p: 1.5,
              borderRadius: "12px",
              backgroundColor: alpha("#7C4DFF", isLight ? 0.08 : 0.14),
              border: `1px solid ${alpha("#7C4DFF", 0.28)}`,
            }}
          >
            <Typography
              variant="caption"
              sx={{
                fontWeight: 800,
                color: isLight ? LIGHT_COLORS.primary : COLORS.primaryLight,
                display: "block",
                mb: 0.4,
              }}
            >
              TL;DR · 24 UNREAD MESSAGES
            </Typography>
            <Typography variant="body2" sx={{ color: cardTextPrimary, fontWeight: 600 }}>
              Team agreed on the v2.4 launch checklist and moved QA sign-off to Thursday morning.
            </Typography>
          </Box>

          <Stack spacing={0.75}>
            {[
              "API migration tested and ready for staging deployment.",
              "Dark mode wallpaper contrast approved by Design.",
            ].map((bullet) => (
              <Stack
                key={bullet}
                direction="row"
                spacing={1}
                sx={{ alignItems: "flex-start" }}
              >
                <Box
                  sx={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    backgroundColor: "#7C4DFF",
                    mt: 0.85,
                    flexShrink: 0,
                  }}
                />
                <Typography variant="caption" sx={{ color: cardTextSecondary, fontSize: "0.8rem" }}>
                  {bullet}
                </Typography>
              </Stack>
            ))}
          </Stack>

          <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 0.75 }}>
            <Chip
              size="small"
              icon={<TaskAltRoundedIcon sx={{ fontSize: 14 }} />}
              label="Deploy staging build · Rafi"
              sx={{
                fontSize: "0.7rem",
                fontWeight: 600,
                backgroundColor: subtleSurface,
                border: `1px solid ${subtleBorder}`,
                color: cardTextPrimary,
              }}
            />
            <Chip
              size="small"
              icon={<TaskAltRoundedIcon sx={{ fontSize: 14 }} />}
              label="Share QA checklist · Maya"
              sx={{
                fontSize: "0.7rem",
                fontWeight: 600,
                backgroundColor: subtleSurface,
                border: `1px solid ${subtleBorder}`,
                color: cardTextPrimary,
              }}
            />
          </Stack>
        </Stack>
      );
    }

    if (selectedId === "assistant") {
      const isGroup = assistantMode === "group";
      return (
        <Stack spacing={1.25}>
          <Stack direction="row" spacing={0.75}>
            <Chip
              label="Group @ai Mention"
              size="small"
              clickable
              onClick={() => setAssistantMode("group")}
              sx={{
                fontSize: "0.7rem",
                fontWeight: 700,
                backgroundColor: isGroup
                  ? alpha(activeFeature.accentColor, 0.2)
                  : "transparent",
                color: isGroup
                  ? isLight
                    ? LIGHT_COLORS.accent
                    : activeFeature.accentColor
                  : cardTextSecondary,
                border: `1px solid ${isGroup ? activeFeature.accentColor : subtleBorder}`,
              }}
            />
            <Chip
              label="Direct Chatty AI Bot"
              size="small"
              clickable
              onClick={() => setAssistantMode("direct")}
              sx={{
                fontSize: "0.7rem",
                fontWeight: 700,
                backgroundColor: !isGroup
                  ? alpha(activeFeature.accentColor, 0.2)
                  : "transparent",
                color: !isGroup
                  ? isLight
                    ? LIGHT_COLORS.accent
                    : activeFeature.accentColor
                  : cardTextSecondary,
                border: `1px solid ${!isGroup ? activeFeature.accentColor : subtleBorder}`,
              }}
            />
          </Stack>

          <Stack spacing={1}>
            <Box
              sx={{
                alignSelf: "flex-end",
                px: 1.5,
                py: 1,
                borderRadius: "12px 12px 4px 12px",
                background: "linear-gradient(135deg, #7C3AED 0%, #6366F1 100%)",
                color: "#FFFFFF",
                maxWidth: "85%",
              }}
            >
              <Typography variant="caption" sx={{ fontSize: "0.8rem" }}>
                {isGroup
                  ? "@ai summarize what we decided about the API deadline"
                  : "Draft a polite follow-up message to our client about Friday's demo."}
              </Typography>
            </Box>

            <Stack direction="row" spacing={1} sx={{ alignItems: "flex-start" }}>
              <Avatar
                sx={{
                  width: 28,
                  height: 28,
                  background: "linear-gradient(135deg, #7C3AED 0%, #6366F1 100%)",
                  color: "#FFFFFF",
                }}
              >
                <AutoAwesomeRoundedIcon sx={{ fontSize: 15 }} />
              </Avatar>
              <Box
                sx={{
                  p: 1.25,
                  borderRadius: "12px 12px 12px 4px",
                  backgroundColor: subtleSurface,
                  border: `1px solid ${subtleBorder}`,
                  flex: 1,
                }}
              >
                <Stack direction="row" spacing={0.6} sx={{ alignItems: "center", mb: 0.3 }}>
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 700,
                      color: isLight ? LIGHT_COLORS.primary : COLORS.primaryLight,
                    }}
                  >
                    Chatty AI
                  </Typography>
                  <Chip
                    label="AI"
                    size="small"
                    sx={{
                      height: 15,
                      fontSize: "0.58rem",
                      fontWeight: 700,
                      backgroundColor: alpha("#7C4DFF", 0.16),
                      color: isLight ? LIGHT_COLORS.primary : COLORS.primaryLight,
                    }}
                  />
                </Stack>
                <Typography variant="caption" sx={{ color: cardTextPrimary, fontSize: "0.79rem", lineHeight: 1.45, display: "block" }}>
                  {isGroup
                    ? "Based on the last 12 messages, you agreed to freeze backend APIs by Wednesday 6 PM and run integration checks Thursday morning."
                    : '"Hi Alex, just checking in ahead of Friday\'s demo—let me know if you need any slides or test credentials beforehand!"'}
                </Typography>
              </Box>
            </Stack>
          </Stack>
        </Stack>
      );
    }

    const preview = REWRITE_PREVIEW_SAMPLES[rewriteTone];
    return (
      <Stack spacing={1.25}>
        <Box
          sx={{
            px: 1.5,
            py: 1,
            borderRadius: "12px",
            backgroundColor: subtleSurface,
            border: `1px solid ${subtleBorder}`,
          }}
        >
          <Typography
            variant="caption"
            sx={{ color: cardTextSecondary, display: "block", mb: 0.25, fontSize: "0.68rem" }}
          >
            Original draft
          </Typography>
          <Typography variant="body2" sx={{ color: cardTextPrimary, fontSize: "0.84rem" }}>
            hey send me the report asap pls
          </Typography>
        </Box>

        <Stack direction="row" spacing={0.75} sx={{ flexWrap: "wrap", gap: 0.6 }}>
          {(
            ["casual", "formal", "shorter", "fix_grammar"] as const
          ).map((toneKey) => {
            const selected = rewriteTone === toneKey;
            return (
              <Chip
                key={toneKey}
                label={REWRITE_PREVIEW_SAMPLES[toneKey].label}
                size="small"
                clickable
                onClick={() => setRewriteTone(toneKey)}
                sx={{
                  fontSize: "0.7rem",
                  fontWeight: 700,
                  backgroundColor: selected
                    ? alpha(activeFeature.accentColor, 0.2)
                    : "transparent",
                  color: selected
                    ? isLight
                      ? LIGHT_COLORS.success
                      : activeFeature.accentColor
                    : cardTextSecondary,
                  border: `1px solid ${selected ? activeFeature.accentColor : subtleBorder}`,
                }}
              />
            );
          })}
        </Stack>

        <Box
          sx={{
            p: 1.35,
            borderRadius: "12px",
            backgroundColor: alpha(activeFeature.accentColor, isLight ? 0.08 : 0.12),
            border: `1px solid ${alpha(activeFeature.accentColor, 0.3)}`,
          }}
        >
          <Typography
            variant="caption"
            sx={{
              fontWeight: 700,
              color: isLight ? LIGHT_COLORS.success : activeFeature.accentColor,
              display: "block",
              mb: 0.35,
            }}
          >
            {preview.label} Preview
          </Typography>
          <Typography variant="body2" sx={{ color: cardTextPrimary, fontSize: "0.84rem" }}>
            {preview.text}
          </Typography>
        </Box>
      </Stack>
    );
  };

  return (
    <Box
      id="ai-features"
      sx={{ py: { xs: 8, md: 13 }, position: "relative", zIndex: 1 }}
    >
      <Container maxWidth="lg">
        <SectionTitle
          badge="BUILT-IN AI SUITE"
          title="Smart AI built into"
          gradientWord="every chat"
          subtitle="Translate messages in real time, catch up on busy threads, ask @ai in any room, and refine your tone before sending—all seamlessly integrated."
        />

        <Box
          sx={{
            mt: { xs: 4, md: 6 },
            display: "grid",
            gridTemplateColumns: { xs: "1fr", lg: "1fr 1.15fr" },
            gap: { xs: 3, lg: 3.5 },
            alignItems: "stretch",
          }}
        >
          {/* Left: Selectable AI Feature List */}
          <Stack spacing={1.75}>
            {AI_FEATURES.map((item, idx) => {
              const isSelected = item.id === selectedId;
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: idx * 0.07 }}
                >
                  <Paper
                    elevation={0}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedId(item.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedId(item.id);
                      }
                    }}
                    sx={{
                      p: 2.25,
                      borderRadius: "18px",
                      cursor: "pointer",
                      position: "relative",
                      overflow: "hidden",
                      backdropFilter: "blur(16px)",
                      background: isSelected
                        ? isLight
                          ? `linear-gradient(135deg, rgba(255, 255, 255, 0.96) 0%, ${alpha(
                              item.accentColor,
                              0.09,
                            )} 100%)`
                          : `linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, ${alpha(
                              item.accentColor,
                              0.14,
                            )} 100%)`
                        : isLight
                          ? "rgba(255, 255, 255, 0.72)"
                          : "rgba(255, 255, 255, 0.025)",
                      border: `1px solid ${
                        isSelected ? item.accentColor : subtleBorder
                      }`,
                      boxShadow: isSelected
                        ? `0 14px 34px ${alpha(item.accentColor, isLight ? 0.16 : 0.22)}`
                        : isLight
                          ? "0 6px 20px rgba(15, 23, 42, 0.04)"
                          : "none",
                      transition: "all 0.28s ease",
                      "&:hover": {
                        borderColor: item.accentColor,
                        transform: "translateY(-2px)",
                      },
                    }}
                  >
                    <Box
                      sx={{
                        position: "absolute",
                        top: 0,
                        bottom: 0,
                        left: 0,
                        width: "4px",
                        backgroundColor: isSelected
                          ? item.accentColor
                          : "transparent",
                        transition: "background-color 0.25s ease",
                      }}
                    />

                    <Stack direction="row" spacing={1.75} sx={{ alignItems: "flex-start" }}>
                      <Box
                        sx={{
                          width: 44,
                          height: 44,
                          borderRadius: "12px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                          backgroundColor: alpha(item.accentColor, isSelected ? 0.2 : 0.1),
                          color: item.accentColor,
                          border: `1px solid ${alpha(item.accentColor, 0.3)}`,
                        }}
                      >
                        {item.icon}
                      </Box>

                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Stack
                          direction="row"
                          sx={{
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 1,
                            mb: 0.4,
                            flexWrap: "wrap",
                          }}
                        >
                          <Typography
                            variant="subtitle1"
                            sx={{
                              fontWeight: 700,
                              fontSize: "1rem",
                              color: cardTextPrimary,
                            }}
                          >
                            {item.title}
                          </Typography>
                          <Chip
                            label={item.tag}
                            size="small"
                            sx={{
                              height: 20,
                              fontSize: "0.65rem",
                              fontWeight: 700,
                              backgroundColor: alpha(item.accentColor, 0.14),
                              color: isLight ? cardTextPrimary : item.accentColor,
                            }}
                          />
                        </Stack>

                        <Typography
                          variant="body2"
                          sx={{
                            color: cardTextSecondary,
                            fontSize: "0.86rem",
                            lineHeight: 1.55,
                          }}
                        >
                          {item.shortDesc}
                        </Typography>
                      </Box>
                    </Stack>
                  </Paper>
                </motion.div>
              );
            })}
          </Stack>

          {/* Right: Detailed Explanation + Interactive Live UI Preview */}
          <Paper
            elevation={0}
            sx={{
              ...(isLight ? lightGlassStyle : glassStyle),
              p: { xs: 2.75, md: 3.5 },
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 2.5,
              position: "relative",
              overflow: "hidden",
            }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeFeature.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
              >
                <Stack spacing={2.25}>
                  {/* Feature Header */}
                  <Box>
                    <Stack
                      direction="row"
                      spacing={1.25}
                      sx={{ alignItems: "center", mb: 1, flexWrap: "wrap" }}
                    >
                      <Box
                        sx={{
                          width: 38,
                          height: 38,
                          borderRadius: "10px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          backgroundColor: alpha(activeFeature.accentColor, 0.16),
                          color: activeFeature.accentColor,
                        }}
                      >
                        {activeFeature.icon}
                      </Box>
                      <Typography
                        variant="h5"
                        sx={{
                          fontWeight: 800,
                          fontSize: { xs: "1.2rem", md: "1.35rem" },
                          color: cardTextPrimary,
                        }}
                      >
                        {activeFeature.title}
                      </Typography>
                    </Stack>

                    <Stack
                      direction="row"
                      spacing={0.6}
                      sx={{ alignItems: "center", mb: 1.25 }}
                    >
                      <PlaceOutlinedIcon
                        sx={{ fontSize: 15, color: activeFeature.accentColor }}
                      />
                      <Typography
                        variant="caption"
                        sx={{
                          fontWeight: 600,
                          color: isLight ? LIGHT_COLORS.primary : COLORS.primaryLight,
                        }}
                      >
                        Where in Chatty: {activeFeature.whereToFind}
                      </Typography>
                    </Stack>

                    <Typography
                      variant="body2"
                      sx={{
                        color: cardTextSecondary,
                        lineHeight: 1.65,
                        fontSize: "0.92rem",
                      }}
                    >
                      {activeFeature.detailDesc}
                    </Typography>
                  </Box>

                  {/* Key Capabilities */}
                  <Stack spacing={0.9}>
                    {activeFeature.highlights.map((point) => (
                      <Stack
                        key={point}
                        direction="row"
                        spacing={1}
                        sx={{ alignItems: "flex-start" }}
                      >
                        <CheckCircleRoundedIcon
                          sx={{
                            fontSize: 17,
                            color: activeFeature.accentColor,
                            mt: 0.25,
                            flexShrink: 0,
                          }}
                        />
                        <Typography
                          variant="body2"
                          sx={{
                            color: cardTextPrimary,
                            fontSize: "0.84rem",
                            lineHeight: 1.5,
                          }}
                        >
                          {point}
                        </Typography>
                      </Stack>
                    ))}
                  </Stack>

                  {/* Interactive In-App Preview Box */}
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: "16px",
                      background: isLight
                        ? "rgba(248, 250, 255, 0.85)"
                        : "rgba(6, 9, 19, 0.65)",
                      border: `1px solid ${subtleBorder}`,
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{
                        display: "block",
                        fontWeight: 700,
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                        fontSize: "0.66rem",
                        color: cardTextSecondary,
                        mb: 1.25,
                      }}
                    >
                      Interactive Preview
                    </Typography>
                    {renderInteractivePreview()}
                  </Box>
                </Stack>
              </motion.div>
            </AnimatePresence>

            {/* Footer Action */}
            <Stack
              direction="row"
              sx={{
                alignItems: "center",
                justifyContent: "space-between",
                pt: 1.25,
                borderTop: `1px solid ${subtleBorder}`,
                flexWrap: "wrap",
                gap: 1.5,
              }}
            >
              <Typography variant="caption" sx={{ color: cardTextSecondary }}>
                Click any feature on the left to explore how it works inside Chatty.
              </Typography>
              <Button
                variant="contained"
                size="small"
                endIcon={<ArrowForwardRoundedIcon />}
                onClick={handleTryInChatty}
                sx={{
                  background: GRADIENTS.brand,
                  color: "#FFFFFF",
                  fontWeight: 700,
                  borderRadius: "10px",
                  px: 2,
                  py: 0.75,
                  textTransform: "none",
                  boxShadow: "0 8px 24px rgba(124, 77, 255, 0.3)",
                  "&:hover": { opacity: 0.92 },
                }}
              >
                Try AI in Chatty
              </Button>
            </Stack>
          </Paper>
        </Box>
      </Container>
    </Box>
  );
};

export default AIFeaturesShowcase;
