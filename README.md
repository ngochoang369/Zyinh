# Zyinh AI

A polished, Claude-inspired AI chatbot powered by **Google Gemini**, built with Next.js, TypeScript, Tailwind CSS and shadcn/ui.

## Features

- Elegant, minimalist chat interface with light/dark mode
- Real-time streaming AI responses (via a secure Supabase Edge Function)
- Markdown rendering with syntax-highlighted code blocks and copy buttons
- Conversation management: create, rename, delete, clear
- Chat history persisted in Supabase
- Model selection and custom system prompt in Settings
- Suggested prompts on the welcome screen
- Stop generation and regenerate response
- Fully responsive with a mobile-friendly sidebar
- API key is **never** exposed to the browser

## Setup

### 1. Environment variables

Copy `.env.example` to `.env` and fill in your values:

```
NEXT_PUBLIC_SUPABASE_URL=<your Supabase project URL>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your Supabase anon key>
```

### 2. Gemini API key

The Gemini API key is stored **server-side only** as a Supabase Edge Function secret:

1. Get a key at [Google AI Studio](https://aistudio.google.com/apikey).
2. In your Supabase dashboard, go to **Edge Functions → Secrets** and add:
   - `GEMINI_API_KEY` = your key

### 3. Database

Create the `conversations` and `messages` tables (see the migration applied via the Supabase MCP tool, or run the schema SQL in `supabase/migrations`).

### 4. Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Architecture

- `app/page.tsx` — main chat screen
- `app/settings/page.tsx` — model + system prompt settings
- `supabase/functions/gemini-chat` — secure streaming proxy to Gemini (SSE)
- `hooks/use-gemini-chat.ts` — streaming chat hook with abort support
- `lib/db.ts` — conversation/message persistence
- `components/` — UI components (sidebar, chat input, message bubbles, markdown renderer)
