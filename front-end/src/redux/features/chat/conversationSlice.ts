/* eslint-disable @typescript-eslint/no-explicit-any */
import { createSlice } from "@reduxjs/toolkit";
import {
  addMessageToGroups,
  formatFirstMessage,
} from "../../../utils/timeFormat";
import { GroupedMessages, TConversationState } from "../../../types";
import { formateMessageAndUpdate } from "../../../utils/common";

const initialState: TConversationState = {
  messages: {},
  receiverId: "",
  isEmojiOpen: false,
  anchorElEmoji: null,
  isOneIcon: false,
  isEmojiAdded: false,
  selectedMessage: {},
  emojiDetailsDialogStatus: false,
  selectedReactions: [],
  editedMessage: {},
  repliedMessage: {},
  isRightSidebarOpen: false,
  translationsByMessage: {},
  activeTranslationByMessage: {},
  conversationTranslationPrefs: {},
  unreadCatchupIdsByConv: {},
  summariesByConv: {},
};
const conversationSlice = createSlice({
  name: "message",
  initialState,
  reducers: {
    SET_CONVERSATION: (state, action) => {
      state.messages = action.payload;
      state.isEmojiAdded = false;
    },
    SET_REAL_TIME_CONVERSATION: (state, action) => {
      const payload = action?.payload;
      const peerId = String(state.receiverId || "");
      if (!peerId || !payload) {
        state.isEmojiAdded = false;
        return;
      }

      const isCurrentGroupChat = String(payload.group_id || "") === peerId;
      const isCurrentDirectChat =
        String(payload.sender_id || "") === peerId ||
        String(payload.receiver_id || payload.receiverId || "") === peerId;

      if (isCurrentDirectChat || isCurrentGroupChat) {
        if (Object.keys(state.messages).length > 0) {
          state.messages = addMessageToGroups(state.messages, payload);
        } else {
          state.messages = formatFirstMessage(payload);
        }
      }
      state.isEmojiAdded = false;
    },
    SET_RECEIVER_ID: (state, action) => {
      if (state.receiverId !== action.payload) {
        state.messages = {};
        state.isEmojiAdded = false;
      }
      state.receiverId = action.payload;
    },
    SET_EMOJI_STATUS: (state, action) => {
      state.isEmojiOpen = action.payload;
    },
    SET_ONE_ICON: (state, action) => {
      state.isOneIcon = action.payload;
    },
    SET_EMOJI_ANCHOR_EL: (state, action) => {
      state.anchorElEmoji = action.payload;
    },
    SET_SELECTED_MESSAGE: (state, action) => {
      state.selectedMessage = action.payload;
    },
    SET_EMOJI_DETAILS_DIALOG_STATUS: (state, action) => {
      state.emojiDetailsDialogStatus = action.payload;
    },
    SET_EMOJI_DETAILS_REACTIONS: (state, action) => {
      state.selectedReactions = action.payload;
    },
    SET_EDITED_MESSAGE: (state, action) => {
      state.editedMessage = action.payload;
    },
    UPDATE_EDITED_MESSAGE: (state, action) => {
      state.messages = formateMessageAndUpdate(
        action.payload,
        state.messages as Record<string, any[]>,
      ) as GroupedMessages;
      state.editedMessage = {};
      if (action.payload?.id) {
        const msgId = String(action.payload.id);
        delete state.translationsByMessage[msgId];
        delete state.activeTranslationByMessage[msgId];
      }
    },
    DELETE_MESSAGE: (state, action) => {
      state.messages = formateMessageAndUpdate(
        action.payload,
        state.messages as Record<string, any[]>,
      ) as GroupedMessages;
      state.editedMessage = {};
    },
    SET_EMOJI_WITH_DATA: (state, action) => {
      state.isEmojiAdded = true;
      state.messages = formateMessageAndUpdate(
        action.payload,
        state.messages as Record<string, any[]>,
      ) as GroupedMessages;
    },
    REMOVE_EMOJI: (state, action) => {
      state.isEmojiAdded = true;
      state.messages = formateMessageAndUpdate(
        action.payload,
        state.messages as Record<string, any[]>,
      ) as GroupedMessages;
    },
    SET_REPLIED_MESSAGE: (state, action) => {
      state.repliedMessage = action.payload;
    },
    SET_RIGHT_SIDEBAR_OPEN_STATUS: (state, action) => {
      state.isRightSidebarOpen = action.payload;
    },
    SET_MESSAGE_SEEN_UPDATE: (state, action) => {
      const { messageId, seen_at } = action.payload;
      for (const dateKey of Object.keys(state.messages)) {
        const message = state.messages[dateKey].find(
          (m) => String(m.id) === String(messageId),
        );
        if (message) {
          message.seen = true;
          if (seen_at) message.seen_at = seen_at;
          break;
        }
      }
    },
    SET_CONVERSATION_TRANSLATION_PREF: (state, action) => {
      const { key, translationEnabled, targetLang } = action.payload;
      if (!key) return;
      state.conversationTranslationPrefs[key] = {
        translationEnabled: Boolean(translationEnabled),
        targetLang: targetLang || "auto",
      };
    },
    SET_MESSAGE_TRANSLATION_LOADING: (state, action) => {
      const { messageId, targetLang } = action.payload;
      const id = String(messageId);
      if (!state.translationsByMessage[id]) {
        state.translationsByMessage[id] = {};
      }
      const prev = state.translationsByMessage[id][targetLang];
      state.translationsByMessage[id][targetLang] = {
        translatedText: prev?.translatedText || "",
        sourceLang: prev?.sourceLang || "",
        targetLang,
        loading: true,
        error: undefined,
      };
      state.activeTranslationByMessage[id] = targetLang;
    },
    SET_MESSAGE_TRANSLATION_SUCCESS: (state, action) => {
      const { messageId, targetLang, sourceLang, translatedText, cached } =
        action.payload;
      const id = String(messageId);
      if (!state.translationsByMessage[id]) {
        state.translationsByMessage[id] = {};
      }
      state.translationsByMessage[id][targetLang] = {
        translatedText,
        sourceLang,
        targetLang,
        cached: Boolean(cached),
        loading: false,
        error: undefined,
      };
      state.activeTranslationByMessage[id] = targetLang;
    },
    SET_MESSAGE_TRANSLATION_ERROR: (state, action) => {
      const { messageId, targetLang, error } = action.payload;
      const id = String(messageId);
      if (!state.translationsByMessage[id]) {
        state.translationsByMessage[id] = {};
      }
      state.translationsByMessage[id][targetLang] = {
        translatedText: "",
        sourceLang: "",
        targetLang,
        loading: false,
        error: error || "Translation failed",
      };
      state.activeTranslationByMessage[id] = targetLang;
    },
    SET_ACTIVE_MESSAGE_TRANSLATION: (state, action) => {
      const { messageId, targetLang } = action.payload;
      state.activeTranslationByMessage[String(messageId)] = targetLang ?? null;
    },
    SET_UNREAD_CATCHUP_IDS: (state, action) => {
      const { key, messageIds } = action.payload;
      if (!key) return;
      state.unreadCatchupIdsByConv[key] = Array.isArray(messageIds)
        ? messageIds.map(String)
        : [];
    },
    CLEAR_UNREAD_CATCHUP_IDS: (state, action) => {
      const { key } = action.payload;
      if (!key) return;
      state.unreadCatchupIdsByConv[key] = [];
    },
    SET_CONVERSATION_SUMMARY: (state, action) => {
      const { cacheKey, summary } = action.payload;
      if (!cacheKey || !summary) return;
      state.summariesByConv[cacheKey] = summary;
    },
  },
});

export const {
  SET_CONVERSATION,
  SET_REAL_TIME_CONVERSATION,
  SET_RECEIVER_ID,
  SET_EMOJI_STATUS,
  SET_EMOJI_ANCHOR_EL,
  SET_ONE_ICON,
  SET_EMOJI_WITH_DATA,
  SET_SELECTED_MESSAGE,
  SET_EMOJI_DETAILS_DIALOG_STATUS,
  SET_EMOJI_DETAILS_REACTIONS,
  REMOVE_EMOJI,
  SET_EDITED_MESSAGE,
  UPDATE_EDITED_MESSAGE,
  DELETE_MESSAGE,
  SET_REPLIED_MESSAGE,
  SET_RIGHT_SIDEBAR_OPEN_STATUS,
  SET_MESSAGE_SEEN_UPDATE,
  SET_CONVERSATION_TRANSLATION_PREF,
  SET_MESSAGE_TRANSLATION_LOADING,
  SET_MESSAGE_TRANSLATION_SUCCESS,
  SET_MESSAGE_TRANSLATION_ERROR,
  SET_ACTIVE_MESSAGE_TRANSLATION,
  SET_UNREAD_CATCHUP_IDS,
  CLEAR_UNREAD_CATCHUP_IDS,
  SET_CONVERSATION_SUMMARY,
} = conversationSlice.actions;
export default conversationSlice.reducer;
