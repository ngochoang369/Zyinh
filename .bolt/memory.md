# Project memory

## Product intent & audience

- Zyinh AI: AI chatbot web app powered by Google Gemini API, Claude-inspired UX, production-ready and fully functional (not static UI).
- Audience: general users wanting a premium chat assistant; expects working CRUD, streaming, history, settings.

## Brand personality & voice

- Intelligent, futuristic, elegant, friendly.
- Name: "Zyinh"; minimalist custom "Z" symbol logo (Lucide icons only; do not copy Claude's branding).
- UI copy is concise and helpful; error states are clear and actionable.

## Visual design & UX direction

- Minimalist, premium layout modeled on Claude AI: left sidebar (logo, New Chat, Search Chats, history with rename/delete, Settings), centered welcome screen ("What can I help you with?"), suggested-prompt empty state, fixed bottom chat input with auto-resize.
- Light-first theme with full dark mode toggle; warm light palette with emerald/teal brand accent, premium neutral tones.
- Rounded corners, subtle shadows, smooth fade-in animations, generous whitespace, modern typography.
- Conversation layout: clean user/AI message separation; markdown rendering, code syntax highlighting, copy buttons on messages and code blocks.
- Responsive: sidebar collapses on desktop and becomes an overlay drawer on mobile; works on desktop/tablet/mobile.
- Interactions: Enter sends, Shift+Enter newline, streaming responses, stop-generating and regenerate buttons; loading/error/empty states everywhere.

## Decisions, constraints & rationale

- Stack: Next.js + TypeScript, Tailwind CSS, shadcn/ui, Lucide icons (no extra UI/icon packages unless necessary — per `.bolt/prompt`).
- Gemini API key is server-side only: calls go through a secure backend (Supabase edge function in current implementation); never in frontend code. Key stored via secure secrets/env, never in memory or code. `.env.example` and README with setup included.
- Chat history persisted in Supabase database (conversations + messages); sidebar supports create/rename/delete/clear.
- Streaming implemented for real-time responses; conversation context maintained; model selection in Settings (Gemini 2.0 Flash default, 4 models offered) plus custom system prompt.
- Edge function's Deno code excluded from Next.js TypeScript compilation to fix build errors.
- App degrades gracefully: shows clear error state when no Gemini key is configured instead of breaking.
- Client hooks in Server Components require "use client" directive (per `.bolt/prompt`).

## Open questions & assumptions

- No Gemini API key configured yet; awaiting user to add `GEMINI_API_KEY` as a Supabase edge function secret — chat replies will error until then.
- Supabase assumed available (database + edge functions already deployed); whether user wants to stay on Supabase vs. local Next.js API routes + localStorage is unconfirmed.
- "Latest stable Gemini model" is assumed to be 2.0 Flash family; may need updating as new models ship.
- User account/auth for chat history not yet established — history is per-device/browser currently.