/*
# Create Zyinh AI chat schema

1. New Tables
- `conversations` — one row per chat conversation.
  - `id` (uuid, primary key, default gen_random_uuid())
  - `title` (text, not null, default 'New Chat')
  - `created_at` (timestamptz, default now())
  - `updated_at` (timestamptz, default now())
- `messages` — one row per message inside a conversation.
  - `id` (uuid, primary key, default gen_random_uuid())
  - `conversation_id` (uuid, not null, references conversations.id ON DELETE CASCADE)
  - `role` (text, not null, check role in ('user','assistant'))
  - `content` (text, not null)
  - `created_at` (timestamptz, default now())

2. Relationships
- `messages.conversation_id` -> `conversations.id` with ON DELETE CASCADE,
  so deleting a conversation removes its messages automatically.

3. Indexes
- `idx_messages_conversation` on messages(conversation_id, created_at) for fast history loading.
- `idx_conversations_updated` on conversations(updated_at) for the sidebar ordering.

4. Security
- Enable RLS on both tables.
- Single-tenant app with NO sign-in: grant SELECT/INSERT/UPDATE/DELETE to anon + authenticated.
- Policies scoped TO anon, authenticated; USING/WITH CHECK (true) is intentional here
  because the app is a shared single-tenant chat with no user accounts.
*/

CREATE TABLE IF NOT EXISTS conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL DEFAULT 'New Chat',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user','assistant')),
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id, created_at);
CREATE INDEX IF NOT EXISTS idx_conversations_updated ON conversations(updated_at DESC);

ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON conversations TO anon, authenticated;
GRANT SELECT, INSERT, DELETE ON messages TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_conversations" ON conversations;
CREATE POLICY "anon_select_conversations" ON conversations FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_conversations" ON conversations;
CREATE POLICY "anon_insert_conversations" ON conversations FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_conversations" ON conversations;
CREATE POLICY "anon_update_conversations" ON conversations FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_conversations" ON conversations;
CREATE POLICY "anon_delete_conversations" ON conversations FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_select_messages" ON messages;
CREATE POLICY "anon_select_messages" ON messages FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_messages" ON messages;
CREATE POLICY "anon_insert_messages" ON messages FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_messages" ON messages;
CREATE POLICY "anon_delete_messages" ON messages FOR DELETE
TO anon, authenticated USING (true);
