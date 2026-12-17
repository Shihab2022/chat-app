/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useRef, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Box,
  Typography,
  IconButton,
  Avatar,
  Badge,
  InputBase,
  Paper,
  Stack,
  Tooltip,
  Button,
  Dialog,
  DialogContent,
  Popover,
  CircularProgress,
  Switch,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
} from "@mui/material";
import Picker from "@emoji-mart/react";
import data from "@emoji-mart/data";
import { useTheme, alpha } from "@mui/material/styles";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import LocalPhoneOutlinedIcon from "@mui/icons-material/LocalPhoneOutlined";
import VideocamOutlinedIcon from "@mui/icons-material/VideocamOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import MoreVertRoundedIcon from "@mui/icons-material/MoreVertRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import InsertEmoticonRoundedIcon from "@mui/icons-material/InsertEmoticonRounded";
import AttachFileRoundedIcon from "@mui/icons-material/AttachFileRounded";
import MicNoneRoundedIcon from "@mui/icons-material/MicNoneRounded";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import ChatBubbleOutlineRoundedIcon from "@mui/icons-material/ChatBubbleOutlineRounded";
import AutoFixHighRoundedIcon from "@mui/icons-material/AutoFixHighRounded";
import PictureAsPdfRoundedIcon from "@mui/icons-material/PictureAsPdfRounded";
import TranslateRoundedIcon from "@mui/icons-material/TranslateRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";

import { CALL_ENABLED } from "../../constants/call";
import { RootState } from "../../redux/store";
import {
  CLEAR_UNREAD_CATCHUP_IDS,
  SET_CONVERSATION,
  SET_CONVERSATION_TRANSLATION_PREF,
  SET_RECEIVER_ID,
  SET_RIGHT_SIDEBAR_OPEN_STATUS,
  SET_REAL_TIME_CONVERSATION,
  SET_REPLIED_MESSAGE,
  SET_EDITED_MESSAGE,
  SET_UNREAD_CATCHUP_IDS,
  UPDATE_EDITED_MESSAGE,
} from "../../redux/features/chat/conversationSlice";
import { CLEAR_UNREAD_FOR_PEER, UPDATE_PEER_LAST_MESSAGE, SET_ALL_USERS } from "../../redux/features/auth/authSlice";
import {
  SET_AUTO_TRANSLATE_ALL_CHATS,
  SET_DISAPPEARING_MODAL_OPEN,
  SET_CONTACT_DETAIL_MODAL,
} from "../../redux/features/settings/settingsSlice";
import {
  sendMessage,
  sendGroupMessageAPI,
  getMessage,
  getGroupMessagesAPI,
  editMessage,
  replyMessageAPI,
  uploadMessageAttachmentAPI,
} from "../../services/message";
import {
  getTranslationPreferenceAPI,
  translateMessageAPI,
  updateTranslationPreferenceAPI,
} from "../../services/ai";
import {
  TRANSLATION_LANGUAGES,
  getConversationPrefKey,
  getLanguageLabel,
  resolveEffectiveTargetLang,
} from "../../utils/translation";
import { unblockUserAPI } from "../../services/auth";
import {
  PURPLE_PRIMARY,
  STATUS_ONLINE,
} from "../../theme";
import Message from "../messages/message";
import EmojiPicker from "../emoji";
import TextSuggestionsPopup from "../ui/TextSuggestionsPopup";
import { useSmartSuggestions } from "../../utils/smartSuggest/useSmartSuggestions";
import { REWRITE_TONES, getRewriteToneLabel } from "../../utils/smartSuggest/aiRewrite";
import useDebouncedText from "../../utils/debouncedSearch";
import { groupMessagesByDate } from "../../utils/timeFormat";
import { showToast } from "../../utils/toast";
import { SUCCESS, FAILED } from "../../constants/common";
import { TUser } from "../../types";
import { useCall } from "../call/CallProvider";
import ChatSummaryDialog from "./ChatSummaryDialog";

// Fast, private writing hints for common chat mistakes. A server-side AI provider
// can be added later without changing the composer UI.
const getWritingSuggestion = (value: string) => {
  const normalized = value
    .replace(/\s{2,}/g, " ")
    .replace(/\bi\b/g, "I")
    .replace(/\bdont\b/gi, "don't")
    .replace(/\bcant\b/gi, "can't")
    .replace(/\bim\b/gi, "I'm")
    .replace(/\bteh\b/gi, "the")
    .replace(/\brecieve\b/gi, "receive");
  const capitalized = normalized ? normalized.charAt(0).toUpperCase() + normalized.slice(1) : normalized;
  return capitalized !== value ? capitalized : null;
};

interface StagedAttachment {
  id: string;
  file: File;
  name: string;
  isImage: boolean;
  previewUrl: string | null;
  status: "uploading" | "uploaded" | "failed";
}

export const ActiveChatView: React.FC = () => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const {
    receiverId,
    messages = {},
    isRightSidebarOpen,
    editedMessage,
    repliedMessage,
    conversationTranslationPrefs = {},
    unreadCatchupIdsByConv = {},
  } = useSelector((state: RootState) => state.message);
  const { allUsers = [], activeUsers = [], loginUser } = useSelector(
    (state: RootState) => state.auth
  );
  const {
    wallpaperStyle,
    disappearingMessages,
    defaultTranslationLang = "auto",
    autoTranslateAllChats = false,
  } = useSelector((state: RootState) => state.settings);
  const { startAudioCall, startVideoCall } = useCall();

  const [lightboxImg, setLightboxImg] = useState<string | null>(null);
  const [emojiAnchorEl, setEmojiAnchorEl] = useState<HTMLElement | null>(null);
  const [translateAnchorEl, setTranslateAnchorEl] = useState<HTMLElement | null>(null);
  const [summaryDialogOpen, setSummaryDialogOpen] = useState(false);
  const [dismissedCatchupConvKey, setDismissedCatchupConvKey] = useState<string | null>(null);
  const [isSavingTranslationPref, setIsSavingTranslationPref] = useState(false);
  const [isTranslatingDraft, setIsTranslatingDraft] = useState(false);
  const [rewriteToolbarOpen, setRewriteToolbarOpen] = useState(false);
  const [draftOriginalBeforeTranslate, setDraftOriginalBeforeTranslate] = useState<string | null>(null);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const { handleInputChange, message: inputMessage, stopTypingEvent } = useDebouncedText(receiverId);
  const writingSuggestion = getWritingSuggestion(inputMessage || "");

  // Harper.js powered spelling / grammar / word-completion popup (English;
  // Bangla text is safely passed through untouched).
  const smart = useSmartSuggestions({
    onApply: (value) => handleInputChange(value),
  });

  // Files picked from the attachment button upload immediately and auto-send
  // (WhatsApp / Messenger flow); entries here only track upload progress.
  const [stagedFiles, setStagedFiles] = useState<StagedAttachment[]>([]);

  // Find active chat user / group
  const activeChat: TUser | undefined = useMemo(() => {
    return (allUsers || []).find((u: TUser) => String(u.id) === String(receiverId));
  }, [allUsers, receiverId]);

  const isAiBotChat = Boolean(activeChat?.isAiBot || activeChat?.role === "ai_bot");
  const isOnline = isAiBotChat || activeChat?.isOnline || activeUsers.includes(String(activeChat?.id));
  const myId = loginUser?.id || "my-user";
  const isBlocked = !activeChat?.isGroup && !isAiBotChat && Boolean(activeChat?.is_blocked || activeChat?.isBlocked);
  const showGroupAiHint = Boolean(
    activeChat?.isGroup && /(?:^|\s)@a(?:i)?$/i.test(inputMessage || ""),
  );
  const prefKey = getConversationPrefKey(receiverId, Boolean(activeChat?.isGroup));
  const unreadCatchupIds = unreadCatchupIdsByConv[prefKey] || [];
  const latestMessageId = useMemo(() => {
    const allLoaded = Object.values(messages).flat();
    const last = allLoaded[allLoaded.length - 1];
    return last?.id ? String(last.id) : undefined;
  }, [messages]);
  const convPref = conversationTranslationPrefs[prefKey] ?? {
    translationEnabled: Boolean(activeChat?.translationEnabled),
    targetLang: activeChat?.translationTargetLang || "auto",
  };
  const translationPref = {
    translationEnabled: convPref.translationEnabled || autoTranslateAllChats,
    targetLang:
      convPref.targetLang && convPref.targetLang !== "auto"
        ? convPref.targetLang
        : defaultTranslationLang || "auto",
  };

  const activeChatExists = Boolean(activeChat);
  const activeChatIsGroup = Boolean(activeChat?.isGroup);
  const activeChatInitialTranslationEnabled = Boolean(activeChat?.translationEnabled);
  const activeChatInitialTargetLang = activeChat?.translationTargetLang || "auto";

  useEffect(() => {
    if (!receiverId || !loginUser?.id || !activeChatExists) return;
    let cancelled = false;

    const currentPrefKey = getConversationPrefKey(receiverId, activeChatIsGroup);
    dispatch(
      SET_CONVERSATION_TRANSLATION_PREF({
        key: currentPrefKey,
        translationEnabled: activeChatInitialTranslationEnabled,
        targetLang: activeChatInitialTargetLang,
      }),
    );

    const params = activeChatIsGroup
      ? { groupId: receiverId }
      : { peerId: receiverId };

    getTranslationPreferenceAPI(params)
      .then((res) => {
        if (cancelled || !res?.success || !res.data) return;
        dispatch(
          SET_CONVERSATION_TRANSLATION_PREF({
            key: currentPrefKey,
            translationEnabled: Boolean(res.data.translationEnabled),
            targetLang: res.data.targetLang || "auto",
          }),
        );
      })
      .catch(() => {
        // Keep hydrated preference from sidebar on transient failure
      });

    return () => {
      cancelled = true;
    };
  }, [
    receiverId,
    loginUser?.id,
    activeChatExists,
    activeChatIsGroup,
    activeChatInitialTranslationEnabled,
    activeChatInitialTargetLang,
    dispatch,
  ]);

  const handleSaveTranslationPreference = async (
    nextEnabled: boolean,
    nextTargetLang: string,
  ) => {
    if (!receiverId || !activeChat) return;
    if (!nextEnabled && autoTranslateAllChats) {
      dispatch(SET_AUTO_TRANSLATE_ALL_CHATS(false));
    }
    const currentPrefKey = getConversationPrefKey(receiverId, Boolean(activeChat.isGroup));
    const prevPref = translationPref;

    dispatch(
      SET_CONVERSATION_TRANSLATION_PREF({
        key: currentPrefKey,
        translationEnabled: nextEnabled,
        targetLang: nextTargetLang,
      }),
    );
    setIsSavingTranslationPref(true);
    try {
      const payload = activeChat.isGroup
        ? { groupId: receiverId, translationEnabled: nextEnabled, targetLang: nextTargetLang }
        : { peerId: receiverId, translationEnabled: nextEnabled, targetLang: nextTargetLang };
      const res = await updateTranslationPreferenceAPI(payload);
      if (res?.success && res.data) {
        dispatch(
          SET_CONVERSATION_TRANSLATION_PREF({
            key: currentPrefKey,
            translationEnabled: Boolean(res.data.translationEnabled),
            targetLang: res.data.targetLang || nextTargetLang,
          }),
        );
        dispatch(
          SET_ALL_USERS(
            allUsers.map((u: TUser) =>
              String(u.id) === String(receiverId)
                ? {
                    ...u,
                    translationEnabled: Boolean(res.data.translationEnabled),
                    translationTargetLang: res.data.targetLang || nextTargetLang,
                  }
                : u,
            ),
          ),
        );
        showToast(
          SUCCESS,
          res.data.translationEnabled
            ? `Auto-translate enabled (${getLanguageLabel(res.data.targetLang)})`
            : "Auto-translate disabled",
        );
      } else {
        dispatch(SET_CONVERSATION_TRANSLATION_PREF({ key: currentPrefKey, ...prevPref }));
        showToast(FAILED, res?.message || "Failed to update translation setting");
      }
    } catch {
      dispatch(SET_CONVERSATION_TRANSLATION_PREF({ key: currentPrefKey, ...prevPref }));
      showToast(FAILED, "Failed to update translation setting");
    } finally {
      setIsSavingTranslationPref(false);
    }
  };

  const handleTranslateDraft = async () => {
    const trimmed = (inputMessage || "").trim();
    if (!trimmed || isTranslatingDraft) return;
    setIsTranslatingDraft(true);
    try {
      const targetLang = resolveEffectiveTargetLang(
        trimmed,
        translationPref.targetLang,
      );
      const res = await translateMessageAPI({ text: trimmed, targetLang });
      if (res?.success && res.data?.translatedText) {
        setDraftOriginalBeforeTranslate(inputMessage);
        handleInputChange(res.data.translatedText);
      } else {
        showToast(FAILED, res?.message || "Failed to translate draft");
      }
    } catch {
      showToast(FAILED, "Failed to translate draft");
    } finally {
      setIsTranslatingDraft(false);
    }
  };

  const handleUnblockActiveChat = async () => {
    if (!activeChat?.id) return;
    try {
      const res = await unblockUserAPI({ friendId: activeChat.id });
      if (res?.success) {
        showToast(SUCCESS, "Contact unblocked successfully!");
        dispatch(
          SET_ALL_USERS(
            allUsers.map((u: TUser) =>
              String(u.id) === String(activeChat.id)
                ? { ...u, is_blocked: false, isBlocked: false }
                : u
            )
          )
        );
      } else {
        showToast(FAILED, res?.message || "Failed to unblock");
      }
    } catch (err) {
      showToast(FAILED, "Failed to unblock contact");
    }
  };

  useEffect(() => {
    if (editedMessage?.id) {
      handleInputChange(editedMessage?.text || "");
    }
  }, [editedMessage?.id]);

  // Fetch real messages when receiverId changes
  useEffect(() => {
    if (receiverId && loginUser?.id) {
      setDismissedCatchupConvKey(null);
      const fetchHistory = async () => {
        setIsLoadingMessages(true);
        try {
          const isGroup = Boolean(activeChatIsGroup);
          const currentPrefKey = getConversationPrefKey(receiverId, isGroup);
          const res = isGroup
            ? await getGroupMessagesAPI({ groupId: receiverId })
            : await getMessage({ myId: loginUser.id, userToChatId: receiverId });
          if (res?.success && res.data) {
            const unreadIds = Array.isArray(res.data)
              ? res.data
                  .filter((m: any) => Boolean(m?.wasUnread) && m?.id)
                  .map((m: any) => String(m.id))
              : [];
            dispatch(
              SET_UNREAD_CATCHUP_IDS({
                key: currentPrefKey,
                messageIds: unreadIds,
              }),
            );
            dispatch(SET_CONVERSATION(groupMessagesByDate(res.data)));
            dispatch(CLEAR_UNREAD_FOR_PEER(receiverId));
          }
        } catch (e) {
          console.error("Failed to load message history:", e);
          showToast(FAILED, "Failed to load messages");
        } finally {
          setIsLoadingMessages(false);
        }
      };
      fetchHistory();
    }
  }, [receiverId, loginUser?.id, activeChatIsGroup, dispatch]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, inputMessage]);


  const handleEditMessage = async () => {
    if (!editedMessage?.id || !inputMessage?.trim()) return;
    setIsSending(true);
    try {
      const res = await editMessage({
        ...editedMessage,
        id: editedMessage.id,
        text: inputMessage.trim(),
        receiverId,
      });
      if (res?.success) {
        dispatch(UPDATE_EDITED_MESSAGE(res.data));
        handleInputChange("");
        dispatch(SET_EDITED_MESSAGE({}));
      }
    } catch (err) {
      console.error("Error editing message:", err);
      showToast(FAILED, "Failed to edit message");
    } finally {
      setIsSending(false);
    }
  };

  const handleReplyMessage = async () => {
    if (!repliedMessage?.id || !inputMessage?.trim()) return;
    setIsSending(true);
    try {
      const res = await replyMessageAPI({
        sender_id: myId,
        receiverId,
        text: inputMessage.trim(),
        replyId: repliedMessage.id,
      });
      if (res?.success && Array.isArray(res.data)) {
        dispatch(SET_CONVERSATION(groupMessagesByDate(res.data)));
        const latest = res.data[res.data.length - 1];
        dispatch(UPDATE_PEER_LAST_MESSAGE({ peerId: receiverId, lastMessage: latest }));
        handleInputChange("");
        dispatch(SET_REPLIED_MESSAGE({}));
      }
    } catch (err) {
      console.error("Error replying to message:", err);
      showToast(FAILED, "Failed to send reply");
    } finally {
      setIsSending(false);
    }
  };

  const handleSendMessage = async () => {
    if (editedMessage?.id) {
      await handleEditMessage();
      return;
    }
    if (repliedMessage?.id) {
      await handleReplyMessage();
      return;
    }
    if (!inputMessage || !inputMessage.trim()) return;

    const textToSend = inputMessage.trim();
    handleInputChange("");
    setDraftOriginalBeforeTranslate(null);
    setRewriteToolbarOpen(false);
    smart.dismissRewritePreview();
    stopTypingEvent();
    setIsSending(true);

    const tempMsg = {
      id: `local-${Date.now()}`,
      sender_id: myId,
      receiverId: receiverId,
      text: textToSend,
      created_at: new Date().toISOString(),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      seen: false,
      pending: true,
    };

    dispatch(SET_REAL_TIME_CONVERSATION(tempMsg));

    try {
      if (activeChat?.isGroup) {
        const res = await sendGroupMessageAPI({ groupId: receiverId, text: textToSend });
        if (res?.success && res.data) {
          dispatch(SET_REAL_TIME_CONVERSATION({ ...res.data, pending: false }));
          dispatch(UPDATE_PEER_LAST_MESSAGE({ peerId: receiverId, lastMessage: res.data }));
        }
      } else {
        const res = await sendMessage({ sender_id: myId, receiverId, text: textToSend });
        if (res?.success && Array.isArray(res.data) && res.data.length > 0) {
          dispatch(SET_CONVERSATION(groupMessagesByDate(res.data)));
          const latest = res.data[res.data.length - 1];
          dispatch(UPDATE_PEER_LAST_MESSAGE({ peerId: receiverId, lastMessage: latest }));
        }
      }
    } catch (err) {
      console.error("Error sending message:", err);
      showToast(FAILED, "Failed to send message");
    } finally {
      setIsSending(false);
    }
  };

  const sendAttachmentMessage = async (uploadData: {
    url: string;
    fileName: string;
    fileType: string;
  }) => {
    const payload =
      uploadData.fileType === "image"
        ? { image: uploadData.url, text: "" }
        : {
            file_url: uploadData.url,
            file_name: uploadData.fileName,
            file_type: "pdf",
            text: "",
          };

    if (activeChat?.isGroup) {
      const res = await sendGroupMessageAPI({ groupId: receiverId, ...payload });
      if (res?.success && res.data) {
        dispatch(SET_REAL_TIME_CONVERSATION(res.data));
        dispatch(UPDATE_PEER_LAST_MESSAGE({ peerId: receiverId, lastMessage: res.data }));
      }
    } else {
      const res = await sendMessage({ sender_id: myId, receiverId, ...payload });
      if (res?.success && Array.isArray(res.data) && res.data.length > 0) {
        dispatch(SET_CONVERSATION(groupMessagesByDate(res.data)));
        const latest = res.data[res.data.length - 1];
        dispatch(UPDATE_PEER_LAST_MESSAGE({ peerId: receiverId, lastMessage: latest }));
      }
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    // Reset the input so the same files can be picked again later.
    e.target.value = "";
    if (!selected.length || !receiverId) return;

    const validFiles = selected.filter(
      (file) => file.type.startsWith("image/") || file.type === "application/pdf"
    );
    if (validFiles.length !== selected.length) {
      showToast(FAILED, "Only images and PDF files are supported");
    }
    if (!validFiles.length) return;

    // WhatsApp / Messenger flow: upload immediately after picking, then send
    // automatically — staged entries below only show upload progress.
    const staged: StagedAttachment[] = validFiles.map((file, index) => ({
      id: `${Date.now()}-${index}-${file.name}`,
      file,
      name: file.name,
      isImage: file.type.startsWith("image/"),
      previewUrl: file.type.startsWith("image/") ? URL.createObjectURL(file) : null,
      status: "uploading" as const,
    }));
    setStagedFiles((prev) => [...prev, ...staged]);
    setIsUploading(true);

    try {
      // Sequential so messages are sent in the same order the files were picked.
      for (const item of staged) {
        try {
          const uploadRes = await uploadMessageAttachmentAPI(item.file);
          if (!uploadRes?.success || !uploadRes.data?.url) {
            throw new Error(uploadRes?.message || "Failed to upload file");
          }
          await sendAttachmentMessage({
            url: uploadRes.data.url,
            fileName: item.name,
            fileType: item.isImage ? "image" : "pdf",
          });
          showToast(SUCCESS, item.isImage ? "Photo sent" : "PDF sent");
        } catch (err) {
          console.error("Upload failed:", err);
          showToast(FAILED, `Failed to send ${item.name}`);
        } finally {
          if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
          setStagedFiles((prev) => prev.filter((p) => p.id !== item.id));
        }
      }
    } finally {
      setIsUploading(false);
    }
  };

  const hasLoadedMessages = Object.keys(messages).length > 0;

  const disappearingLabel =
    disappearingMessages === "off"
      ? "Off"
      : disappearingMessages === "24h"
      ? "24 Hours"
      : disappearingMessages === "30d"
      ? "30 Days"
      : "7 Days";

  if (!activeChat) {
    return (
      <Box
        sx={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          p: 3,
          ...wallpaperStyle,
        }}
      >
        <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
          Conversation not found.
        </Typography>
      </Box>
    );
  }


  return (
    <Box
      sx={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        backgroundColor: theme.palette.background.default,
        overflow: "hidden",
      }}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        accept="image/*,application/pdf"
        multiple
        style={{ display: "none" }}
      />

      {/* ── Chat Header matching PDF Page 2 ── */}
      <Box
        sx={{
          px: 2.5,
          py: 1.5,
          borderBottom: `1px solid ${theme.palette.divider}`,
          backgroundColor: theme.palette.mode === "dark" ? theme.palette.background.paper : "#FFFFFF",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          zIndex: 2,
        }}
      >
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", minWidth: 0 }}>
          <IconButton
            size="small"
            onClick={() => dispatch(SET_RECEIVER_ID(""))}
            sx={{ display: { xs: "flex", md: "none" }, color: theme.palette.text.secondary }}
          >
            <ArrowBackRoundedIcon />
          </IconButton>

          <Badge
            overlap="circular"
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            variant={isOnline ? "dot" : "standard"}
            sx={{
              flexShrink: 0,
              "& .MuiBadge-badge": {
                backgroundColor: STATUS_ONLINE,
                boxShadow: "0 0 0 2px #FFFFFF",
                width: 9,
                height: 9,
                borderRadius: "50%",
              },
            }}
          >
            <Avatar
              src={isAiBotChat ? undefined : activeChat?.avatar || activeChat?.img}
              alt={activeChat?.name}
              onClick={() => dispatch(SET_CONTACT_DETAIL_MODAL({ open: true, contact: activeChat }))}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  dispatch(SET_CONTACT_DETAIL_MODAL({ open: true, contact: activeChat }));
                }
              }}
              sx={{
                width: 42,
                height: 42,
                fontSize: "0.9rem",
                fontWeight: 700,
                background: isAiBotChat
                  ? `linear-gradient(135deg, ${PURPLE_PRIMARY} 0%, #6366F1 100%)`
                  : undefined,
                backgroundColor: isAiBotChat ? undefined : alpha(PURPLE_PRIMARY, 0.15),
                color: isAiBotChat ? "#FFFFFF" : PURPLE_PRIMARY,
                cursor: "pointer",
              }}
            >
              {isAiBotChat ? (
                <AutoAwesomeRoundedIcon sx={{ fontSize: 21 }} />
              ) : (
                activeChat?.name?.[0]?.toUpperCase()
              )}
            </Avatar>
          </Badge>

          <Box sx={{ minWidth: 0 }}>
            <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
              <Typography noWrap variant="subtitle1" sx={{ fontWeight: 700, fontSize: "0.95rem", lineHeight: 1.2 }}>
                {activeChat.name}
              </Typography>
              {isAiBotChat && (
                <Chip
                  label="AI"
                  size="small"
                  sx={{
                    height: 18,
                    fontSize: "0.62rem",
                    fontWeight: 700,
                    backgroundColor: alpha(PURPLE_PRIMARY, 0.14),
                    color: PURPLE_PRIMARY,
                  }}
                />
              )}
            </Stack>

            <Typography
              variant="caption"
              sx={{
                color: theme.palette.text.secondary,
                fontSize: "0.75rem",
                display: "inline-flex",
                alignItems: "center",
                gap: 0.5,
              }}
            >
              {isAiBotChat ? "Online · Gemini AI Assistant" : isOnline ? "Online" : "Offline"}
              {disappearingMessages !== "off" && (
                <>
                  <AccessTimeRoundedIcon sx={{ fontSize: 13, color: theme.palette.text.secondary, ml: 0.5 }} />
                  <span>{disappearingLabel}</span>
                </>
              )}
            </Typography>
          </Box>
        </Stack>

        {/* Right Header Action Icons */}
        <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
          <Tooltip
            title={
              unreadCatchupIds.length > 0
                ? `Catch Me Up (${unreadCatchupIds.length} unread)`
                : "Catch Me Up (AI Summary)"
            }
            arrow
          >
            <IconButton
              size="small"
              aria-label="Catch Me Up AI Summary"
              onClick={() => setSummaryDialogOpen(true)}
              sx={{
                color:
                  unreadCatchupIds.length > 0
                    ? PURPLE_PRIMARY
                    : theme.palette.text.secondary,
                backgroundColor:
                  unreadCatchupIds.length > 0
                    ? alpha(PURPLE_PRIMARY, 0.12)
                    : "transparent",
              }}
            >
              <Badge
                badgeContent={unreadCatchupIds.length}
                color="primary"
                max={99}
                invisible={unreadCatchupIds.length === 0}
                sx={{
                  "& .MuiBadge-badge": {
                    fontSize: "0.62rem",
                    height: 16,
                    minWidth: 16,
                    px: 0.4,
                  },
                }}
              >
                <AutoAwesomeRoundedIcon sx={{ fontSize: 19 }} />
              </Badge>
            </IconButton>
          </Tooltip>

          <Tooltip
            title={
              translationPref.translationEnabled
                ? `Auto-translate on (${getLanguageLabel(translationPref.targetLang)})`
                : "Message Translation"
            }
            arrow
          >
            <IconButton
              size="small"
              onClick={(e) => setTranslateAnchorEl(e.currentTarget)}
              sx={{
                color: translationPref.translationEnabled
                  ? PURPLE_PRIMARY
                  : theme.palette.text.secondary,
                backgroundColor: translationPref.translationEnabled
                  ? alpha(PURPLE_PRIMARY, 0.12)
                  : "transparent",
              }}
            >
              <TranslateRoundedIcon sx={{ fontSize: 20 }} />
            </IconButton>
          </Tooltip>

          <Popover
            open={Boolean(translateAnchorEl)}
            anchorEl={translateAnchorEl}
            onClose={() => setTranslateAnchorEl(null)}
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            transformOrigin={{ vertical: "top", horizontal: "right" }}
            slotProps={{
              paper: {
                sx: {
                  width: 300,
                  p: 2,
                  borderRadius: "14px",
                  border: `1px solid ${theme.palette.divider}`,
                  boxShadow: "0 14px 36px rgba(0,0,0,0.16)",
                },
              },
            }}
          >
            <Stack spacing={1.5}>
              <Stack
                direction="row"
                sx={{ alignItems: "center", justifyContent: "space-between" }}
              >
                <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                  <TranslateRoundedIcon sx={{ fontSize: 18, color: PURPLE_PRIMARY }} />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    Real-Time Translation
                  </Typography>
                </Stack>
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

              <Stack
                direction="row"
                sx={{
                  alignItems: "center",
                  justifyContent: "space-between",
                  py: 0.5,
                }}
              >
                <Box sx={{ pr: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600, fontSize: "0.82rem" }}>
                    Auto-translate incoming
                  </Typography>
                  <Typography variant="caption" sx={{ color: theme.palette.text.secondary }}>
                    Saved per conversation
                  </Typography>
                </Box>
                <Switch
                  size="small"
                  checked={translationPref.translationEnabled}
                  disabled={isSavingTranslationPref}
                  onChange={(e) =>
                    void handleSaveTranslationPreference(
                      e.target.checked,
                      translationPref.targetLang,
                    )
                  }
                />
              </Stack>

              <FormControl fullWidth size="small">
                <InputLabel id="conv-translation-lang-label">Target Language</InputLabel>
                <Select
                  labelId="conv-translation-lang-label"
                  label="Target Language"
                  value={translationPref.targetLang || "auto"}
                  disabled={isSavingTranslationPref}
                  onChange={(e) =>
                    void handleSaveTranslationPreference(
                      true,
                      String(e.target.value),
                    )
                  }
                >
                  {TRANSLATION_LANGUAGES.map((lang) => (
                    <MenuItem key={lang.code} value={lang.code}>
                      {lang.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Typography variant="caption" sx={{ color: theme.palette.text.secondary, lineHeight: 1.35 }}>
                Auto mode defaults to English ↔ Bangla. Select any language above to automatically show messages in that language, or translate individual bubbles and drafts on demand.
              </Typography>
            </Stack>
          </Popover>

          <Tooltip title="Search in Chat" arrow>
            <IconButton size="small" sx={{ color: theme.palette.text.secondary }}>
              <SearchRoundedIcon sx={{ fontSize: 20 }} />
            </IconButton>
          </Tooltip>

          {CALL_ENABLED && !activeChat?.isGroup && !isAiBotChat && (
            <>
              <Tooltip title={isBlocked ? "Unblock to call" : "Audio Call"} arrow>
                <IconButton
                  size="small"
                  disabled={isBlocked}
                  onClick={() => void startAudioCall(activeChat)}
                  sx={{ color: theme.palette.text.secondary }}
                >
                  <LocalPhoneOutlinedIcon sx={{ fontSize: 20 }} />
                </IconButton>
              </Tooltip>

              <Tooltip title={isBlocked ? "Unblock to call" : "Video Call"} arrow>
                <IconButton
                  size="small"
                  disabled={isBlocked}
                  onClick={() => void startVideoCall(activeChat)}
                  sx={{ color: theme.palette.text.secondary }}
                >
                  <VideocamOutlinedIcon sx={{ fontSize: 20 }} />
                </IconButton>
              </Tooltip>
            </>
          )}

          <Tooltip title="Contact Details" arrow>
            <IconButton
              size="small"
              onClick={() => dispatch(SET_CONTACT_DETAIL_MODAL({ open: true, contact: activeChat }))}
              sx={{ color: theme.palette.text.secondary }}
            >
              <InfoOutlinedIcon sx={{ fontSize: 20 }} />
            </IconButton>
          </Tooltip>

          <IconButton
            size="small"
            onClick={() => dispatch(SET_RIGHT_SIDEBAR_OPEN_STATUS(!isRightSidebarOpen))}
            sx={{ color: theme.palette.text.secondary }}
          >
            <MoreVertRoundedIcon sx={{ fontSize: 20 }} />
          </IconButton>
        </Stack>
      </Box>

      {/* ── Catch Me Up Unread Banner ── */}
      {unreadCatchupIds.length >= 2 && dismissedCatchupConvKey !== prefKey && (
        <Box
          sx={{
            px: 2.5,
            py: 0.85,
            backgroundColor:
              theme.palette.mode === "dark"
                ? alpha(PURPLE_PRIMARY, 0.14)
                : alpha(PURPLE_PRIMARY, 0.06),
            borderBottom: `1px solid ${theme.palette.divider}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
            <AutoAwesomeRoundedIcon sx={{ color: PURPLE_PRIMARY, fontSize: 18, flexShrink: 0 }} />
            <Typography
              variant="caption"
              noWrap
              sx={{ color: theme.palette.text.primary, fontWeight: 600 }}
            >
              You have {unreadCatchupIds.length} unread messages · Summarize with Gemini AI
            </Typography>
          </Box>
          <Stack direction="row" spacing={0.5} sx={{ alignItems: "center", flexShrink: 0 }}>
            <Button
              size="small"
              variant="contained"
              onClick={() => setSummaryDialogOpen(true)}
              sx={{
                fontSize: "0.7rem",
                fontWeight: 600,
                py: 0.25,
                px: 1.25,
                minWidth: 0,
                borderRadius: "6px",
              }}
            >
              Catch Me Up
            </Button>
            <IconButton
              size="small"
              aria-label="Dismiss catch up banner"
              onClick={() => {
                setDismissedCatchupConvKey(prefKey);
                dispatch(CLEAR_UNREAD_CATCHUP_IDS({ key: prefKey }));
              }}
              sx={{ color: theme.palette.text.secondary }}
            >
              <CloseRoundedIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Stack>
        </Box>
      )}

      {/* ── Auto-Translate Active Banner ── */}
      {translationPref.translationEnabled && (
        <Box
          sx={{
            px: 2.5,
            py: 0.85,
            backgroundColor: theme.palette.mode === "dark" ? alpha(PURPLE_PRIMARY, 0.1) : alpha(PURPLE_PRIMARY, 0.04),
            borderBottom: `1px solid ${theme.palette.divider}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <TranslateRoundedIcon sx={{ color: PURPLE_PRIMARY, fontSize: 17 }} />
            <Typography variant="caption" sx={{ color: theme.palette.text.primary, fontWeight: 600 }}>
              Real-time Gemini translation active · {getLanguageLabel(translationPref.targetLang)}
            </Typography>
          </Box>
          <Button
            size="small"
            onClick={() =>
              void handleSaveTranslationPreference(false, translationPref.targetLang)
            }
            disabled={isSavingTranslationPref}
            sx={{ fontSize: "0.7rem", fontWeight: 600, py: 0.2, minWidth: 0, color: PURPLE_PRIMARY }}
          >
            Turn off
          </Button>
        </Box>
      )}

      {/* ── Disappearing Messages Banner matching PDF Page 2 ── */}
      {disappearingMessages !== "off" && (
        <Box
          sx={{
            px: 2.5,
            py: 1,
            backgroundColor: theme.palette.mode === "dark" ? alpha(PURPLE_PRIMARY, 0.1) : alpha(PURPLE_PRIMARY, 0.04),
            borderBottom: `1px solid ${theme.palette.divider}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
            <AccessTimeRoundedIcon sx={{ color: PURPLE_PRIMARY, fontSize: 18 }} />
            <Box>
              <Typography variant="caption" sx={{ fontWeight: 700, fontSize: "0.78rem", color: theme.palette.text.primary, display: "block" }}>
                Disappearing Messages Enabled
              </Typography>
              <Typography variant="caption" sx={{ color: theme.palette.text.secondary, fontSize: "0.72rem" }}>
                Messages disappear after {disappearingLabel}.
              </Typography>
            </Box>
          </Box>

          <Button
            size="small"
            variant="outlined"
            onClick={() => dispatch(SET_DISAPPEARING_MODAL_OPEN(true))}
            sx={{
              borderColor: PURPLE_PRIMARY,
              color: PURPLE_PRIMARY,
              fontSize: "0.72rem",
              fontWeight: 600,
              py: 0.35,
              px: 1.25,
              borderRadius: "6px",
              "&:hover": {
                borderColor: "#6D28D9",
                backgroundColor: alpha(PURPLE_PRIMARY, 0.08),
              },
            }}
          >
            Change
          </Button>
        </Box>
      )}

      {/* ── Blocked Contact Banner ── */}
      {isBlocked && (
        <Box
          sx={{
            px: 2.5,
            py: 1.25,
            backgroundColor: alpha(theme.palette.error.main, 0.08),
            borderBottom: `1px solid ${alpha(theme.palette.error.main, 0.2)}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Typography variant="body2" sx={{ color: "error.main", fontWeight: 600, fontSize: "0.825rem" }}>
            🚫 You have blocked this contact. Unblock to send and receive messages.
          </Typography>
          <Button
            size="small"
            variant="contained"
            color="success"
            onClick={handleUnblockActiveChat}
            sx={{ fontSize: "0.72rem", py: 0.35, px: 1.5, borderRadius: "6px" }}
          >
            Unblock
          </Button>
        </Box>
      )}

      {/* ── Scrollable Messages Stream with Wallpaper ── */}
      <Box
        sx={{
          flex: 1,
          overflowY: "auto",
          overflowX: "hidden",
          p: { xs: 1.5, sm: 2.5 },
          display: "flex",
          flexDirection: "column",
          gap: 2,
          minWidth: 0,
          ...wallpaperStyle,
        }}
      >
        {!hasLoadedMessages && isLoadingMessages ? (
          <Box
            sx={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              py: 8,
            }}
          >
            <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
              Loading messages...
            </Typography>
          </Box>
        ) : !hasLoadedMessages ? (
          <Box
            sx={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              py: 8,
              px: 3,
              textAlign: "center",
            }}
          >
            <Box
              sx={{
                width: 72,
                height: 72,
                borderRadius: "50%",
                background: isAiBotChat
                  ? `linear-gradient(135deg, ${PURPLE_PRIMARY} 0%, #6366F1 100%)`
                  : undefined,
                backgroundColor: isAiBotChat
                  ? undefined
                  : theme.palette.mode === "dark"
                  ? "rgba(255,255,255,0.05)"
                  : "#F3F4F6",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mb: 2,
              }}
            >
              {isAiBotChat ? (
                <AutoAwesomeRoundedIcon sx={{ fontSize: 32, color: "#FFFFFF" }} />
              ) : (
                <ChatBubbleOutlineRoundedIcon sx={{ fontSize: 32, color: theme.palette.text.secondary }} />
              )}
            </Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }}>
              {isAiBotChat ? "Ask Chatty AI anything" : "No messages yet"}
            </Typography>
            <Typography variant="body2" sx={{ color: theme.palette.text.secondary, maxWidth: 320 }}>
              {isAiBotChat
                ? "Ask questions, brainstorm ideas, or draft messages with Gemini AI."
                : `Send a message to start the conversation with ${activeChat.name}.`}
            </Typography>
            {isAiBotChat && (
              <Stack
                direction="row"
                sx={{ mt: 2, flexWrap: "wrap", gap: 0.75, justifyContent: "center" }}
              >
                {[
                  "Draft a polite follow-up message",
                  "Summarize key points concisely",
                  "Help me reply professionally",
                ].map((starter) => (
                  <Chip
                    key={starter}
                    label={starter}
                    size="small"
                    clickable
                    onClick={() => handleInputChange(starter)}
                    sx={{
                      fontSize: "0.75rem",
                      backgroundColor: alpha(PURPLE_PRIMARY, 0.1),
                      color: PURPLE_PRIMARY,
                      fontWeight: 600,
                    }}
                  />
                ))}
              </Stack>
            )}
          </Box>
        ) : (
          <Message />
        )}

        <div ref={messagesEndRef} />
      </Box>

      {/* ── Bottom Message Input matching PDF Page 2 ── */}
      <Box
        sx={{
          p: 1.5,
          px: { xs: 1.5, sm: 2.5 },
          borderTop: `1px solid ${theme.palette.divider}`,
          backgroundColor: theme.palette.mode === "dark" ? theme.palette.background.paper : "#FFFFFF",
          position: "relative",
        }}
      >
        {/* Reply / Edit preview */}
        {Object.keys(repliedMessage || {}).length > 0 && (
          <Box
            sx={{
              mb: 1,
              px: 1.5,
              py: 1,
              borderRadius: "8px",
              backgroundColor: alpha(PURPLE_PRIMARY, 0.06),
              borderLeft: `3px solid ${PURPLE_PRIMARY}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1,
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: PURPLE_PRIMARY, display: "block" }}>
                Replying to message
              </Typography>
              <Typography variant="body2" noWrap sx={{ color: theme.palette.text.secondary }}>
                {repliedMessage?.text || (repliedMessage?.image ? "Photo" : repliedMessage?.file ? "PDF" : "Message")}
              </Typography>
            </Box>
            <IconButton size="small" onClick={() => dispatch(SET_REPLIED_MESSAGE({}))}>
              <CloseRoundedIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Box>
        )}

        {editedMessage?.id && (
          <Box
            sx={{
              mb: 1,
              px: 1.5,
              py: 1,
              borderRadius: "8px",
              backgroundColor: alpha(PURPLE_PRIMARY, 0.06),
              borderLeft: `3px solid ${PURPLE_PRIMARY}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1,
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: PURPLE_PRIMARY, display: "block" }}>
                Editing message
              </Typography>
              <Typography variant="body2" noWrap sx={{ color: theme.palette.text.secondary }}>
                {editedMessage?.text}
              </Typography>
            </Box>
            <IconButton
              size="small"
              onClick={() => {
                dispatch(SET_EDITED_MESSAGE({}));
                handleInputChange("");
              }}
            >
              <CloseRoundedIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Box>
        )}

        <Popover
          open={Boolean(emojiAnchorEl)}
          anchorEl={emojiAnchorEl}
          onClose={() => setEmojiAnchorEl(null)}
          anchorOrigin={{ vertical: "top", horizontal: "left" }}
          transformOrigin={{ vertical: "bottom", horizontal: "left" }}
        >
          <Box sx={{ p: 0.5 }}>
            <Picker
              data={data}
              onEmojiSelect={(emoji: { native: string }) => {
                handleInputChange(`${inputMessage || ""}${emoji.native}`);
                setEmojiAnchorEl(null);
              }}
              previewPosition="none"
            />
          </Box>
        </Popover>

        {showGroupAiHint && !isBlocked && (
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 0.75, px: 1.25, py: 0.55, borderRadius: 2, backgroundColor: alpha(PURPLE_PRIMARY, 0.08), color: theme.palette.text.secondary }}>
            <AutoAwesomeRoundedIcon sx={{ fontSize: 16, color: PURPLE_PRIMARY }} />
            <Typography variant="caption" sx={{ flex: 1 }} noWrap>
              Ask @ai (Chatty AI) to answer or draft using this group&apos;s thread context
            </Typography>
            <Button
              size="small"
              onClick={() => {
                const completed = (inputMessage || "").replace(/@a(?:i)?$/i, "@ai ");
                handleInputChange(completed);
                smart.inputRef.current?.focus();
              }}
              sx={{ minWidth: 0, px: 0.75, fontSize: "0.7rem", color: PURPLE_PRIMARY }}
            >
              Use @ai
            </Button>
          </Box>
        )}

        {smart.rewritePreview && !isBlocked && (
          <Box
            sx={{
              mb: 0.75,
              px: 1.25,
              py: 0.85,
              borderRadius: 2,
              backgroundColor: alpha(PURPLE_PRIMARY, 0.08),
              border: `1px solid ${alpha(PURPLE_PRIMARY, 0.25)}`,
            }}
          >
            <Stack
              direction="row"
              sx={{ alignItems: "center", justifyContent: "space-between", mb: 0.4, gap: 1 }}
            >
              <Stack direction="row" spacing={0.6} sx={{ alignItems: "center" }}>
                <AutoFixHighRoundedIcon sx={{ fontSize: 16, color: PURPLE_PRIMARY }} />
                <Typography variant="caption" sx={{ fontWeight: 700, color: PURPLE_PRIMARY }}>
                  {getRewriteToneLabel(smart.rewritePreview.tone)} · Gemini AI
                </Typography>
              </Stack>
              <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                <Button
                  size="small"
                  variant="contained"
                  onClick={() => {
                    smart.applyRewritePreview();
                    setRewriteToolbarOpen(false);
                  }}
                  sx={{ minWidth: 0, px: 1, py: 0.2, fontSize: "0.7rem", borderRadius: "6px" }}
                >
                  Apply
                </Button>
                <IconButton
                  size="small"
                  aria-label="Dismiss rewrite preview"
                  onClick={() => smart.dismissRewritePreview()}
                >
                  <CloseRoundedIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </Stack>
            </Stack>
            <Typography variant="body2" sx={{ fontSize: "0.82rem", whiteSpace: "pre-wrap" }}>
              {smart.rewritePreview.rewrittenText}
            </Typography>
          </Box>
        )}

        {smart.rewriteError && !isBlocked && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1,
              mb: 0.75,
              px: 1.25,
              py: 0.5,
              borderRadius: 2,
              backgroundColor: alpha(theme.palette.error.main, 0.08),
            }}
          >
            <Typography variant="caption" color="error">
              {smart.rewriteError}
            </Typography>
            <IconButton size="small" onClick={() => smart.dismissRewritePreview()}>
              <CloseRoundedIcon sx={{ fontSize: 15 }} />
            </IconButton>
          </Box>
        )}

        {smart.lastOriginalBeforeRewrite !== null && !smart.rewritePreview && !isBlocked && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.75,
              mb: 0.75,
              px: 1.25,
              py: 0.5,
              borderRadius: 2,
              backgroundColor: alpha(PURPLE_PRIMARY, 0.08),
              color: theme.palette.text.secondary,
            }}
          >
            <AutoFixHighRoundedIcon sx={{ fontSize: 16, color: PURPLE_PRIMARY }} />
            <Typography variant="caption" sx={{ flex: 1 }} noWrap>
              Draft rewritten with Gemini AI
            </Typography>
            <Button
              size="small"
              onClick={() => smart.undoRewrite()}
              sx={{ minWidth: 0, px: 0.75, fontSize: "0.7rem", color: PURPLE_PRIMARY }}
            >
              Undo
            </Button>
          </Box>
        )}

        {rewriteToolbarOpen && Boolean(inputMessage?.trim()) && !isBlocked && (
          <Paper
            elevation={0}
            onMouseDown={(e) => e.preventDefault()}
            sx={{
              mb: 0.75,
              px: 1.25,
              py: 0.75,
              borderRadius: 2,
              border: `1px solid ${theme.palette.divider}`,
              backgroundColor:
                theme.palette.mode === "dark" ? alpha("#FFFFFF", 0.04) : "#FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 0.75,
            }}
          >
            <Stack direction="row" spacing={0.6} sx={{ alignItems: "center", flexWrap: "wrap", gap: 0.5 }}>
              <Stack direction="row" spacing={0.5} sx={{ alignItems: "center", mr: 0.5 }}>
                <AutoFixHighRoundedIcon sx={{ fontSize: 16, color: PURPLE_PRIMARY }} />
                <Typography variant="caption" sx={{ fontWeight: 700, color: theme.palette.text.secondary }}>
                  Rewrite:
                </Typography>
              </Stack>
              {REWRITE_TONES.map((tone) => {
                const isLoading = smart.rewriteLoadingTone === tone.id;
                const isSelected = smart.rewritePreview?.tone === tone.id;
                return (
                  <Tooltip key={tone.id} title={tone.description} arrow>
                    <Chip
                      label={tone.label}
                      size="small"
                      clickable
                      disabled={Boolean(smart.rewriteLoadingTone)}
                      icon={isLoading ? <CircularProgress size={12} /> : undefined}
                      onClick={() => void smart.requestRewrite(tone.id, inputMessage)}
                      sx={{
                        height: 24,
                        fontSize: "0.72rem",
                        fontWeight: 600,
                        backgroundColor: isSelected
                          ? alpha(PURPLE_PRIMARY, 0.16)
                          : undefined,
                        color: isSelected ? PURPLE_PRIMARY : undefined,
                      }}
                    />
                  </Tooltip>
                );
              })}
            </Stack>
            <IconButton
              size="small"
              aria-label="Close AI rewrite toolbar"
              onClick={() => setRewriteToolbarOpen(false)}
            >
              <CloseRoundedIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Paper>
        )}

        {draftOriginalBeforeTranslate !== null && !isBlocked && (
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 0.75, px: 1.25, py: 0.5, borderRadius: 2, backgroundColor: alpha(PURPLE_PRIMARY, 0.08), color: theme.palette.text.secondary }}>
            <TranslateRoundedIcon sx={{ fontSize: 16, color: PURPLE_PRIMARY }} />
            <Typography variant="caption" sx={{ flex: 1 }} noWrap>
              Draft translated with Gemini AI
            </Typography>
            <Button
              size="small"
              onClick={() => {
                handleInputChange(draftOriginalBeforeTranslate);
                setDraftOriginalBeforeTranslate(null);
              }}
              sx={{ minWidth: 0, px: 0.75, fontSize: "0.7rem", color: PURPLE_PRIMARY }}
            >
              Undo
            </Button>
          </Box>
        )}

        {writingSuggestion && !isBlocked && (
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 0.75, px: 1.25, py: 0.6, borderRadius: 2, backgroundColor: alpha(PURPLE_PRIMARY, 0.08), color: theme.palette.text.secondary }}>
            <AutoFixHighRoundedIcon sx={{ fontSize: 17, color: PURPLE_PRIMARY }} />
            <Typography variant="caption" sx={{ flex: 1 }} noWrap>
              Suggested: {writingSuggestion}
            </Typography>
            <Button size="small" onClick={() => handleInputChange(writingSuggestion)} sx={{ minWidth: 0, px: 0.75, fontSize: "0.7rem", color: PURPLE_PRIMARY }}>
              Apply
            </Button>
          </Box>
        )}

        <Box ref={smart.anchorRef} sx={{ position: "relative" }}>
          {stagedFiles.length > 0 && (
            <Stack direction="row" spacing={1} sx={{ mb: 0.75, flexWrap: "wrap" }}>
              {stagedFiles.map((item) => (
                <Box
                  key={item.id}
                  sx={{
                    position: "relative",
                    width: 64,
                    height: 64,
                    borderRadius: 2,
                    overflow: "hidden",
                    border: `1px solid ${theme.palette.divider}`,
                    backgroundColor: theme.palette.background.default,
                    flexShrink: 0,
                  }}
                >
                  {item.previewUrl ? (
                    <Box
                      component="img"
                      src={item.previewUrl}
                      alt={item.name}
                      sx={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    <Stack sx={{ height: "100%", alignItems: "center", justifyContent: "center", p: 0.5 }}>
                      <PictureAsPdfRoundedIcon sx={{ fontSize: 22, color: "#EF4444" }} />
                      <Typography variant="caption" noWrap sx={{ fontSize: "0.55rem", maxWidth: "100%" }}>
                        {item.name}
                      </Typography>
                    </Stack>
                  )}
                  {item.status === "uploading" && (
                    <CircularProgress
                      size={18}
                      sx={{ position: "absolute", top: "50%", left: "50%", mt: "-9px", ml: "-9px", color: PURPLE_PRIMARY }}
                    />
                  )}
                </Box>
              ))}
            </Stack>
          )}

        <Paper
          elevation={0}
          component="form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!isBlocked) {
              handleSendMessage();
            }
          }}
          sx={{
            display: "flex",
            alignItems: "center",
            px: 1.25,
            py: 0.5,
            borderRadius: "10px",
            backgroundColor: isBlocked
              ? theme.palette.mode === "dark" ? alpha("#FFFFFF", 0.02) : "#F3F4F6"
              : theme.palette.mode === "dark" ? alpha("#FFFFFF", 0.04) : "#F8F9FB",
            border: `1px solid ${theme.palette.divider}`,
            opacity: isBlocked ? 0.7 : 1,
            "&:focus-within": {
              borderColor: isBlocked ? theme.palette.divider : PURPLE_PRIMARY,
              boxShadow: isBlocked ? "none" : `0 0 0 2px ${alpha(PURPLE_PRIMARY, 0.15)}`,
            },
          }}
        >
          {/* Audio recording / mic icon */}
          <IconButton size="small" disabled={isBlocked} sx={{ color: theme.palette.text.secondary }}>
            <MicNoneRoundedIcon sx={{ fontSize: 20 }} />
          </IconButton>

          {/* Emoji button */}
          <IconButton
            size="small"
            disabled={isBlocked}
            onClick={(e) => setEmojiAnchorEl(e.currentTarget)}
            sx={{ color: emojiAnchorEl ? PURPLE_PRIMARY : theme.palette.text.secondary }}
          >
            <InsertEmoticonRoundedIcon sx={{ fontSize: 20 }} />
          </IconButton>

          {/* Text input with placeholder "Type Your Message" */}
          <InputBase
            fullWidth
            disabled={isBlocked}
            inputRef={smart.inputRef}
            placeholder={
              isBlocked
                ? "Unblock contact to send message"
                : activeChat?.isGroup
                ? "Type Your Message (mention @ai to ask AI)"
                : isAiBotChat
                ? "Ask Chatty AI anything or request a message draft..."
                : "Type Your Message"
            }
            value={inputMessage}
            onChange={(e) => {
              setDraftOriginalBeforeTranslate(null);
              handleInputChange(e.target.value);
              smart.handleChange(
                e.target.value,
                (e.target as HTMLInputElement).selectionStart ?? undefined
              );
            }}
            onFocus={(e) => smart.handleFocus(e.target as HTMLInputElement)}
            onBlur={smart.handleBlur}
            onKeyDown={(e) => {
              // When the suggestion popup is open, ↑↓/Enter/Esc/Tab are consumed
              // by it (Enter applies the correction instead of sending).
              if (!isBlocked && smart.handleKeyDown(e)) return;
              if (e.key === "Enter" && !e.shiftKey && !isBlocked) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            sx={{
              ml: 1,
              mr: 1,
              fontSize: "0.85rem",
              color: theme.palette.text.primary,
            }}
          />

          {/* AI Rewrite & Tone Changer button */}
          {Boolean(inputMessage?.trim()) && !isBlocked && (
            <Tooltip title="AI Rewrite & Tone Changer" arrow>
              <span>
                <IconButton
                  size="small"
                  aria-label="AI Rewrite & Tone Changer"
                  onClick={() => setRewriteToolbarOpen((prev) => !prev)}
                  disabled={Boolean(smart.rewriteLoadingTone) || isSending}
                  sx={{
                    color: rewriteToolbarOpen ? "#FFFFFF" : PURPLE_PRIMARY,
                    backgroundColor: rewriteToolbarOpen ? PURPLE_PRIMARY : "transparent",
                    "&:hover": {
                      backgroundColor: rewriteToolbarOpen
                        ? "#6D28D9"
                        : alpha(PURPLE_PRIMARY, 0.1),
                    },
                  }}
                >
                  {smart.rewriteLoadingTone ? (
                    <CircularProgress size={16} />
                  ) : (
                    <AutoFixHighRoundedIcon sx={{ fontSize: 19 }} />
                  )}
                </IconButton>
              </span>
            </Tooltip>
          )}

          {/* Translate draft button */}
          {Boolean(inputMessage?.trim()) && !isBlocked && (
            <Tooltip
              title={`Translate draft (${getLanguageLabel(
                resolveEffectiveTargetLang(inputMessage || "", translationPref.targetLang),
              )})`}
              arrow
            >
              <span>
                <IconButton
                  size="small"
                  onClick={() => void handleTranslateDraft()}
                  disabled={isTranslatingDraft || isSending}
                  sx={{ color: PURPLE_PRIMARY }}
                >
                  {isTranslatingDraft ? (
                    <CircularProgress size={16} />
                  ) : (
                    <TranslateRoundedIcon sx={{ fontSize: 19 }} />
                  )}
                </IconButton>
              </span>
            </Tooltip>
          )}

          {/* Attachment button */}
          <IconButton
            size="small"
            onClick={() => fileInputRef.current?.click()}
            disabled={isBlocked || isUploading}
            sx={{ color: theme.palette.text.secondary }}
          >
            {isUploading ? (
              <CircularProgress size={18} />
            ) : (
              <AttachFileRoundedIcon sx={{ fontSize: 20, transform: "rotate(45deg)" }} />
            )}
          </IconButton>

          <IconButton
            size="small"
            onClick={handleSendMessage}
            disabled={isBlocked || !inputMessage?.trim() || isSending || isUploading}
            sx={{
              backgroundColor: PURPLE_PRIMARY,
              color: "#FFFFFF",
              borderRadius: "8px",
              width: 34,
              height: 34,
              ml: 0.5,
              "&:hover": { backgroundColor: "#6D28D9" },
              "&.Mui-disabled": {
                backgroundColor: alpha(PURPLE_PRIMARY, 0.4),
                color: alpha("#FFFFFF", 0.7),
              },
            }}
          >
            <SendRoundedIcon sx={{ fontSize: 17 }} />
          </IconButton>
        </Paper>

          <TextSuggestionsPopup
            items={smart.items}
            activeIndex={smart.activeIndex}
            position={smart.position}
            onApply={(index) => smart.applySuggestion(index)}
            onRewrite={(tone) => void smart.requestRewrite(tone, inputMessage)}
            rewriteLoadingTone={smart.rewriteLoadingTone}
          />
        </Box>

        <EmojiPicker />
      </Box>

      {/* Catch Me Up Summary Modal */}
      <ChatSummaryDialog
        open={summaryDialogOpen}
        onClose={() => setSummaryDialogOpen(false)}
        conversationId={String(receiverId || "")}
        conversationName={activeChat?.name || "Conversation"}
        isGroup={Boolean(activeChat?.isGroup)}
        unreadMessageIds={unreadCatchupIds}
        latestMessageId={latestMessageId}
      />

      {/* Lightbox Modal */}
      <Dialog
        open={Boolean(lightboxImg)}
        onClose={() => setLightboxImg(null)}
        maxWidth="md"
        slotProps={{
          paper: { sx: { backgroundColor: "transparent", boxShadow: "none", p: 0 } },
        }}
      >
        <DialogContent sx={{ p: 0, textAlign: "center" }}>
          {lightboxImg && (
            <Box
              component="img"
              src={lightboxImg}
              alt="Preview"
              sx={{
                maxWidth: "90vw",
                maxHeight: "85vh",
                borderRadius: "12px",
                boxShadow: "0 10px 40px rgba(0,0,0,0.5)",
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default ActiveChatView;
