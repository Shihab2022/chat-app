/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import ContentCopyRoundedIcon from "@mui/icons-material/ContentCopyRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import FormatListBulletedRoundedIcon from "@mui/icons-material/FormatListBulletedRounded";
import TaskAltRoundedIcon from "@mui/icons-material/TaskAltRounded";

import { RootState } from "../../redux/store";
import { SET_CONVERSATION_SUMMARY } from "../../redux/features/chat/conversationSlice";
import { summarizeConversationAPI } from "../../services/ai";
import { ConversationSummary } from "../../types";
import { PURPLE_PRIMARY } from "../../theme";
import { getConversationPrefKey } from "../../utils/translation";
import { showToast } from "../../utils/toast";
import { FAILED, SUCCESS } from "../../constants/common";

type SummaryScopeOption = "unread" | "recent50" | "recent100";

interface ChatSummaryDialogProps {
  open: boolean;
  onClose: () => void;
  conversationId: string;
  conversationName: string;
  isGroup: boolean;
  unreadMessageIds: string[];
  latestMessageId?: string;
}

const formatTimeRange = (from?: string | null, to?: string | null): string => {
  if (!from || !to) return "";
  const start = new Date(from);
  const end = new Date(to);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return "";
  const opts: Intl.DateTimeFormatOptions = {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  };
  return `${start.toLocaleString([], opts)} – ${end.toLocaleString([], opts)}`;
};

export const ChatSummaryDialog: React.FC<ChatSummaryDialogProps> = ({
  open,
  onClose,
  conversationId,
  conversationName,
  isGroup,
  unreadMessageIds,
  latestMessageId,
}) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const { summariesByConv = {}, conversationTranslationPrefs = {} } =
    useSelector((state: RootState) => state.message);

  const prefKey = getConversationPrefKey(conversationId, isGroup);
  const convTargetLang =
    conversationTranslationPrefs[prefKey]?.targetLang || "auto";

  const [scope, setScope] = useState<SummaryScopeOption>(
    unreadMessageIds.length > 0 ? "unread" : "recent50",
  );
  const [outputLang, setOutputLang] = useState<string>(
    convTargetLang === "bn" || convTargetLang === "en" ? convTargetLang : "auto",
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setScope(unreadMessageIds.length > 0 ? "unread" : "recent50");
    setOutputLang(
      convTargetLang === "bn" || convTargetLang === "en"
        ? convTargetLang
        : "auto",
    );
  }, [open, conversationId, unreadMessageIds.length, convTargetLang]);

  const cacheKey = useMemo(
    () =>
      `${prefKey}:${scope}:${outputLang}:${latestMessageId || "none"}:${unreadMessageIds.length}`,
    [prefKey, scope, outputLang, latestMessageId, unreadMessageIds.length],
  );

  const cachedSummary: ConversationSummary | undefined = summariesByConv[cacheKey];

  const runSummarize = async (forceRefresh = false) => {
    if (!conversationId) return;
    if (!forceRefresh && cachedSummary) {
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const targetPayload = isGroup
        ? { groupId: conversationId }
        : { peerId: conversationId };

      const mode = scope === "unread" ? "unread" : "recent";
      const limit = scope === "recent100" ? 100 : 50;

      const res = await summarizeConversationAPI({
        ...targetPayload,
        mode,
        ...(scope === "unread" && unreadMessageIds.length > 0
          ? { messageIds: unreadMessageIds }
          : {}),
        limit,
        targetLang: outputLang,
      });

      if (res?.success && res.data) {
        const summary: ConversationSummary = {
          ...res.data,
          generatedAt: new Date().toISOString(),
          lastMessageId: latestMessageId,
        };
        dispatch(SET_CONVERSATION_SUMMARY({ cacheKey, summary }));
      } else {
        setError(res?.message || "Failed to generate summary");
      }
    } catch {
      setError("Failed to generate conversation summary");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    void runSummarize(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, cacheKey]);

  const handleCopySummary = async () => {
    if (!cachedSummary) return;
    const lines: string[] = [
      `Catch Me Up — ${conversationName}`,
      `Summary (${cachedSummary.messageCount} messages): ${cachedSummary.headline}`,
    ];
    if (cachedSummary.bulletPoints.length > 0) {
      lines.push("", "Key Takeaways:");
      cachedSummary.bulletPoints.forEach((point) => lines.push(`• ${point}`));
    }
    if (cachedSummary.actionItems.length > 0) {
      lines.push("", "Action Items:");
      cachedSummary.actionItems.forEach((item) =>
        lines.push(
          `- [ ] ${item.task}${item.owner ? ` (${item.owner})` : ""}`,
        ),
      );
    }
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      showToast(SUCCESS, "Summary copied to clipboard");
    } catch {
      showToast(FAILED, "Unable to copy summary");
    }
  };

  const rangeLabel = formatTimeRange(
    cachedSummary?.timeRange?.from,
    cachedSummary?.timeRange?.to,
  );

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      slotProps={{
        paper: {
          sx: {
            borderRadius: "16px",
            border: `1px solid ${theme.palette.divider}`,
            backgroundImage: "none",
          },
        },
      }}
    >
      <DialogTitle sx={{ pb: 1.25 }}>
        <Stack
          direction="row"
          sx={{ alignItems: "center", justifyContent: "space-between", gap: 1 }}
        >
          <Stack direction="row" spacing={1} sx={{ alignItems: "center", minWidth: 0 }}>
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: "10px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: alpha(PURPLE_PRIMARY, 0.14),
                color: PURPLE_PRIMARY,
                flexShrink: 0,
              }}
            >
              <AutoAwesomeRoundedIcon sx={{ fontSize: 19 }} />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }} noWrap>
                  Catch Me Up
                </Typography>
                <Chip
                  label="Gemini AI"
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: "0.65rem",
                    fontWeight: 700,
                    backgroundColor: alpha(PURPLE_PRIMARY, 0.12),
                    color: PURPLE_PRIMARY,
                  }}
                />
              </Stack>
              <Typography
                variant="caption"
                noWrap
                sx={{ color: theme.palette.text.secondary, display: "block" }}
              >
                {conversationName}
              </Typography>
            </Box>
          </Stack>

          <IconButton size="small" onClick={onClose} aria-label="Close summary">
            <CloseRoundedIcon fontSize="small" />
          </IconButton>
        </Stack>
      </DialogTitle>

      <Divider />

      <DialogContent sx={{ pt: 2, pb: 2 }}>
        {/* Scope and language controls */}
        <Stack
          direction="row"
          sx={{
            flexWrap: "wrap",
            gap: 0.75,
            mb: 2,
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Stack direction="row" spacing={0.75} sx={{ flexWrap: "wrap" }}>
            {unreadMessageIds.length > 0 && (
              <Chip
                label={`Unread (${unreadMessageIds.length})`}
                size="small"
                clickable
                color={scope === "unread" ? "primary" : "default"}
                variant={scope === "unread" ? "filled" : "outlined"}
                onClick={() => setScope("unread")}
              />
            )}
            <Chip
              label="Last 50"
              size="small"
              clickable
              color={scope === "recent50" ? "primary" : "default"}
              variant={scope === "recent50" ? "filled" : "outlined"}
              onClick={() => setScope("recent50")}
            />
            <Chip
              label="Last 100"
              size="small"
              clickable
              color={scope === "recent100" ? "primary" : "default"}
              variant={scope === "recent100" ? "filled" : "outlined"}
              onClick={() => setScope("recent100")}
            />
          </Stack>

          <Stack direction="row" spacing={0.5}>
            {[
              { code: "auto", label: "Auto" },
              { code: "en", label: "EN" },
              { code: "bn", label: "BN" },
            ].map((lang) => (
              <Chip
                key={lang.code}
                label={lang.label}
                size="small"
                clickable
                variant={outputLang === lang.code ? "filled" : "outlined"}
                onClick={() => setOutputLang(lang.code)}
                sx={
                  outputLang === lang.code
                    ? {
                        backgroundColor: alpha(PURPLE_PRIMARY, 0.16),
                        color: PURPLE_PRIMARY,
                        fontWeight: 700,
                      }
                    : undefined
                }
              />
            ))}
          </Stack>
        </Stack>

        {isLoading ? (
          <Stack
            spacing={1.5}
            sx={{ py: 5, alignItems: "center", justifyContent: "center" }}
          >
            <CircularProgress size={28} sx={{ color: PURPLE_PRIMARY }} />
            <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
              Summarizing conversation with Gemini AI...
            </Typography>
          </Stack>
        ) : error ? (
          <Box
            sx={{
              p: 2,
              borderRadius: "12px",
              backgroundColor: alpha(theme.palette.error.main, 0.08),
              border: `1px solid ${alpha(theme.palette.error.main, 0.25)}`,
              textAlign: "center",
            }}
          >
            <Typography variant="body2" color="error" sx={{ mb: 1.25 }}>
              {error}
            </Typography>
            <Button
              size="small"
              variant="outlined"
              color="error"
              onClick={() => void runSummarize(true)}
            >
              Try Again
            </Button>
          </Box>
        ) : cachedSummary ? (
          <Stack spacing={2}>
            {/* Headline TL;DR */}
            <Box
              sx={{
                p: 1.5,
                borderRadius: "12px",
                backgroundColor: alpha(PURPLE_PRIMARY, 0.08),
                border: `1px solid ${alpha(PURPLE_PRIMARY, 0.2)}`,
              }}
            >
              <Stack
                direction="row"
                sx={{
                  alignItems: "center",
                  justifyContent: "space-between",
                  mb: 0.5,
                  gap: 1,
                }}
              >
                <Typography
                  variant="caption"
                  sx={{ fontWeight: 700, color: PURPLE_PRIMARY, letterSpacing: 0.3 }}
                >
                  TL;DR · {cachedSummary.messageCount}{" "}
                  {cachedSummary.messageCount === 1 ? "message" : "messages"}
                </Typography>
                {rangeLabel && (
                  <Typography
                    variant="caption"
                    sx={{ color: theme.palette.text.secondary, fontSize: "0.7rem" }}
                  >
                    {rangeLabel}
                  </Typography>
                )}
              </Stack>
              <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.5 }}>
                {cachedSummary.headline}
              </Typography>
            </Box>

            {/* Bullet points */}
            {cachedSummary.bulletPoints.length > 0 && (
              <Box>
                <Stack
                  direction="row"
                  spacing={0.75}
                  sx={{ alignItems: "center", mb: 1 }}
                >
                  <FormatListBulletedRoundedIcon
                    sx={{ fontSize: 17, color: PURPLE_PRIMARY }}
                  />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    Key Takeaways
                  </Typography>
                </Stack>
                <Stack spacing={0.85}>
                  {cachedSummary.bulletPoints.map((point, idx) => (
                    <Stack
                      key={`${idx}-${point.slice(0, 16)}`}
                      direction="row"
                      spacing={1}
                      sx={{ alignItems: "flex-start" }}
                    >
                      <Box
                        sx={{
                          width: 6,
                          height: 6,
                          borderRadius: "50%",
                          backgroundColor: PURPLE_PRIMARY,
                          mt: 0.9,
                          flexShrink: 0,
                        }}
                      />
                      <Typography variant="body2" sx={{ lineHeight: 1.5 }}>
                        {point}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              </Box>
            )}

            {/* Action items */}
            <Box>
              <Stack
                direction="row"
                spacing={0.75}
                sx={{ alignItems: "center", mb: 1 }}
              >
                <TaskAltRoundedIcon sx={{ fontSize: 17, color: PURPLE_PRIMARY }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  Action Items
                </Typography>
              </Stack>

              {cachedSummary.actionItems.length > 0 ? (
                <Stack spacing={0.85}>
                  {cachedSummary.actionItems.map((item, idx) => (
                    <Box
                      key={`${idx}-${item.task.slice(0, 16)}`}
                      sx={{
                        p: 1,
                        borderRadius: "10px",
                        border: `1px solid ${theme.palette.divider}`,
                        backgroundColor: alpha(
                          theme.palette.background.default,
                          0.5,
                        ),
                        display: "flex",
                        alignItems: "flex-start",
                        justifyContent: "space-between",
                        gap: 1,
                      }}
                    >
                      <Stack
                        direction="row"
                        spacing={0.9}
                        sx={{ alignItems: "flex-start", minWidth: 0 }}
                      >
                        <CheckCircleOutlineRoundedIcon
                          sx={{
                            fontSize: 17,
                            color: PURPLE_PRIMARY,
                            mt: 0.2,
                            flexShrink: 0,
                          }}
                        />
                        <Typography variant="body2" sx={{ lineHeight: 1.45 }}>
                          {item.task}
                        </Typography>
                      </Stack>
                      {item.owner && (
                        <Chip
                          label={item.owner}
                          size="small"
                          sx={{
                            height: 22,
                            fontSize: "0.7rem",
                            fontWeight: 600,
                            flexShrink: 0,
                          }}
                        />
                      )}
                    </Box>
                  ))}
                </Stack>
              ) : (
                <Typography
                  variant="caption"
                  sx={{ color: theme.palette.text.secondary }}
                >
                  No explicit action items or follow-ups found in these messages.
                </Typography>
              )}
            </Box>

            {/* Participants */}
            {cachedSummary.participants.length > 0 && (
              <Stack
                direction="row"
                sx={{ flexWrap: "wrap", gap: 0.75, alignItems: "center" }}
              >
                <Typography
                  variant="caption"
                  sx={{ color: theme.palette.text.secondary, fontWeight: 600 }}
                >
                  Participants:
                </Typography>
                {cachedSummary.participants.map((person) => (
                  <Chip
                    key={person}
                    label={person}
                    size="small"
                    variant="outlined"
                    sx={{ height: 22, fontSize: "0.72rem" }}
                  />
                ))}
              </Stack>
            )}
          </Stack>
        ) : null}
      </DialogContent>

      <Divider />

      <DialogActions sx={{ px: 2.5, py: 1.5, justifyContent: "space-between" }}>
        <Button
          size="small"
          startIcon={<RefreshRoundedIcon />}
          disabled={isLoading}
          onClick={() => void runSummarize(true)}
          sx={{ color: theme.palette.text.secondary }}
        >
          Regenerate
        </Button>

        <Stack direction="row" spacing={1}>
          {cachedSummary && cachedSummary.messageCount > 0 && (
            <Button
              size="small"
              variant="outlined"
              startIcon={<ContentCopyRoundedIcon />}
              onClick={() => void handleCopySummary()}
            >
              Copy Summary
            </Button>
          )}
          <Button size="small" variant="contained" onClick={onClose}>
            Done
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
};

export default ChatSummaryDialog;
