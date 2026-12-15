# 🤖 AI Features Roadmap — Chatty

This document outlines the AI features that can be implemented in **Chatty** based on its existing architecture (**React + TypeScript + Vite + MUI + Redux + Harper.js** on the front end, and **Express + PostgreSQL + Socket.io + Cloudinary** on the back end).

> **Current Foundation:** The project currently uses `harper.js` and a local completion dictionary in `front-end/src/utils/smartSuggest/` for client-side spelling, grammar, and word-completion suggestions (with Bangla-safe handling via `hasBangla`). No LLM or external AI SDK is installed yet in `back-end/package.json` or `front-end/package.json`.

---

## 📋 Overview (14 Planned AI Features)

| Category | Features | Existing Integration Points |
| :--- | :--- | :--- |
| **1. Messaging & Writing** | 4 | `smartSuggest`, `message.routes.ts`, `socket.io` |
| **2. Audio, Video & Calls** | 3 | `AudioPlayerMessage.tsx`, `call.interface.ts`, `call_logs` |
| **3. Media & File Attachments** | 3 | `10_message_attachments.ts`, Cloudinary upload, `userSettings.ts` |
| **4. Search, Assistant & Moderation** | 4 | PostgreSQL (`pg`), `ChatsSidebar.tsx`, `GroupsSidebar.tsx` |

---

## 1. 💬 Messaging & Writing (4 Features)

### 1.1 Context-Aware Smart Replies
- **What it does:** Suggests 2–3 quick one-tap reply chips above the message composer based on the most recent messages in a 1:1 or group chat.
- **Integration point:** Extend the composer alongside `useSmartSuggestions.ts` and read recent context from `GET /api/message/get` or `GET /api/message/group/get`.

### 1.2 AI Rewrite & Tone Changer
- **What it does:** Allows users to rewrite a message draft (`Casual`, `Formal`, `Shorter`, `Fix Grammar`) before sending.
- **Integration point:** Enhances the existing `harper.js`-powered `smartSuggest` UI in `front-end/src/utils/smartSuggest/`.

### 1.3 Real-Time Message Translation
- **What it does:** Translates incoming or outgoing messages per conversation (for example, English ↔ Bangla, complementing the existing `hasBangla` detection in `textUtils.ts`).
- **Integration point:** Message bubbles (`showingMessage.tsx`) + optional per-conversation preference in PostgreSQL.

### 1.4 AI Chat Summarizer ("Catch Me Up")
- **What it does:** Summarizes unread messages in busy group chats or long 1:1 threads into concise bullet points and action items.
- **Integration point:** Group and 1:1 message endpoints (`getGroupMessages` / `getMessage`) and chat header actions.

---

## 2. 📞 Audio, Video & Calls (3 Features)

### 2.1 Voice Message Transcription
- **What it does:** Automatically transcribes voice/audio attachments into readable text underneath the audio player.
- **Integration point:** `AudioPlayerMessage.tsx` and uploaded audio attachments stored via `file_url` / `file_type` (`10_message_attachments.ts`).

### 2.2 Call Summary & Action Items
- **What it does:** Generates a summary and key takeaways after completed audio or video calls.
- **Integration point:** Attaches summaries to `call_logs` records (`call.interface.ts`) and displays them in `CallsSidebar.tsx`.

### 2.3 Live Call Captions & Translation
- **What it does:** Streams real-time speech-to-text captions (and optional translated subtitles) during active WebRTC calls.
- **Integration point:** WebRTC call screens (`ActiveCallScreen.tsx`) and Socket.io signaling channels.

---

## 3. 🖼️ Media & File Attachments (3 Features)

### 3.1 Document / PDF Q&A
- **What it does:** Lets users summarize or ask questions directly about PDFs and documents shared in a conversation.
- **Integration point:** Shared files from `GET /api/message/shared` and Cloudinary raw uploads (`/api/message/upload`).

### 3.2 Image Understanding, OCR & Alt-Text
- **What it does:** Extracts text from screenshots/documents (OCR) and generates image descriptions for searchability and accessibility.
- **Integration point:** Image attachments in `message.interface.ts` (`image`, `file_url`, `file_type`) and `imgViewer.tsx`.

### 3.3 AI Wallpaper & Avatar Generator
- **What it does:** Generates custom chat wallpapers or group/profile avatars from text prompts.
- **Integration point:** Plugs into `APPLY_WALLPAPER` in `front-end/src/utils/userSettings.ts` and `AppearanceSidebar.tsx`, or group avatar uploads.

---

## 4. 🔍 Search, Assistant & Moderation (4 Features)

### 4.1 Semantic Search Across Chats
- **What it does:** Enables natural-language search by meaning (e.g., *"that restaurant recommendation from last week"*) rather than exact keyword matches.
- **Integration point:** Vector embeddings stored in PostgreSQL (e.g., `pgvector`) paired with the chat/contact search UI.

### 4.2 In-Chat AI Assistant (`@ai` Mention / Bot)
- **What it does:** A built-in AI assistant reachable via `@ai` in group chats or as a direct chat contact to answer questions, draft messages, or reference thread context.
- **Integration point:** Socket.io message events (`sendMessage` / `sendGroupMessage`) and a dedicated back-end AI service module (e.g., `back-end/src/app/modules/ai/`).

### 4.3 Content Moderation & Spam / Phishing Detection
- **What it does:** Flags abusive messages, suspicious links, or spam invitations before or upon delivery.
- **Integration point:** Middleware/hooks on `/api/message/send`, `/api/message/group/send`, and group/friend invitations.

### 4.4 Smart Notification Digest & Priority Filtering
- **What it does:** Highlights urgent messages, direct questions, or mentions while summarizing low-priority group chatter.
- **Integration point:** Sidebar conversation lists (`ChatsSidebar.tsx`, `GroupsSidebar.tsx`) and Socket.io notification handlers.

---

## 🚀 Suggested Rollout Phases

### Phase 1 — Quick Wins (Highest ROI)
1. **Unread / Group Chat Summarizer**
2. **Context-Aware Smart Replies + AI Tone Rewrite**
3. **Message Translation**
4. **In-Chat `@ai` Assistant**

### Phase 2 — Media & Voice Intelligence
5. **Voice Message Transcription**
6. **Document / PDF Q&A**
7. **Image OCR & Descriptions**

### Phase 3 — Search, Calls & Safety
8. **Semantic Search (`pgvector`)**
9. **Content Moderation & Link Safety**
10. **Call Summaries & Live Captions**
11. **AI Wallpaper / Avatar Generator & Smart Digests**
