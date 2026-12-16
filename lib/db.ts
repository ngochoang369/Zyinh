import { supabase } from './supabase';
import { ChatMessage, Conversation } from './types';

export async function listConversations(): Promise<Conversation[]> {
  const { data: convs, error } = await supabase
    .from('conversations')
    .select('id, title, created_at, updated_at')
    .order('updated_at', { ascending: false });

  if (error) throw new Error(error.message);

  if (!convs || convs.length === 0) return [];

  const { data: msgs, error: msgError } = await supabase
    .from('messages')
    .select('id, conversation_id, role, content, created_at')
    .order('created_at', { ascending: true });

  if (msgError) throw new Error(msgError.message);

  return (convs as any[]).map((c) => ({
    id: c.id,
    title: c.title,
    createdAt: c.created_at,
    updatedAt: c.updated_at,
    messages: ((msgs ?? []) as any[])
      .filter((m) => m.conversation_id === c.id)
      .map(
        (m): ChatMessage => ({
          id: m.id,
          role: m.role,
          content: m.content,
          createdAt: m.created_at,
        })
      ),
  }));
}

function uuid(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export async function createConversation(title: string = 'New Chat'): Promise<Conversation> {
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from('conversations')
    .insert({ title })
    .select('id, title, created_at, updated_at')
    .single();

  if (error || !data) throw new Error(error?.message ?? 'Failed to create conversation');
  return { id: (data as any).id, title: (data as any).title, createdAt: (data as any).created_at, updatedAt: (data as any).updated_at, messages: [] };
}

export async function updateConversationTitle(id: string, title: string): Promise<void> {
  const { error } = await supabase
    .from('conversations')
    .update({ title, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function touchConversation(id: string): Promise<void> {
  const { error } = await supabase
    .from('conversations')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteConversation(id: string): Promise<void> {
  const { error } = await supabase.from('conversations').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function clearConversationMessages(id: string): Promise<void> {
  const { error } = await supabase.from('messages').delete().eq('conversation_id', id);
  if (error) throw new Error(error.message);
}

export async function insertMessage(conversationId: string, role: 'user' | 'assistant', content: string): Promise<ChatMessage> {
  const { data, error } = await supabase
    .from('messages')
    .insert({ conversation_id: conversationId, role, content })
    .select('id, role, content, created_at')
    .single();

  if (error || !data) throw new Error(error?.message ?? 'Failed to save message');
  const d = data as any;
  return { id: d.id, role: d.role, content: d.content, createdAt: d.created_at };
}

export function generateId(): string {
  return uuid();
}
