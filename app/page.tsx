'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/sidebar';
import { WelcomeScreen } from '@/components/welcome-screen';
import { ChatInput } from '@/components/chat-input';
import { MessageBubble } from '@/components/message-bubble';
import { useGeminiChat } from '@/hooks/use-gemini-chat';
import { useSettings } from '@/hooks/use-settings';
import {
  Conversation,
  ChatMessage,
} from '@/lib/types';
import {
  createConversation,
  deleteConversation,
  listConversations,
  updateConversationTitle,
  clearConversationMessages,
  generateId,
} from '@/lib/db';
import { AlertCircle } from 'lucide-react';

export default function HomePage() {
  const router = useRouter();
  const { settings } = useSettings();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [conversationError, setConversationError] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);
  const streamingAssistantRef = useRef<string | null>(null);

  const { streaming, error, clearError, sendMessage, stopGeneration } = useGeminiChat({
    model: settings.model,
    systemPrompt: settings.systemPrompt,
  });

  const activeConversation = conversations.find((c) => c.id === activeId) ?? null;

  const refreshConversations = useCallback(async () => {
    try {
      const convs = await listConversations();
      setConversations(convs);
      setConversationError(null);
      return convs;
    } catch (err) {
      setConversationError(err instanceof Error ? err.message : 'Failed to load chats.');
      return [];
    }
  }, []);

  useEffect(() => {
    (async () => {
      const convs = await refreshConversations();
      setLoadingHistory(false);
      if (convs.length > 0) {
        setActiveId(convs[0].id);
        setMessages(convs[0].messages);
      }
    })();
  }, [refreshConversations]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, streaming]);

  const handleSelectConversation = (id: string) => {
    if (streaming) stopGeneration();
    setActiveId(id);
    const conv = conversations.find((c) => c.id === id);
    setMessages(conv?.messages ?? []);
    clearError();
  };

  const handleNewChat = () => {
    if (streaming) stopGeneration();
    setActiveId(null);
    setMessages([]);
    setInput('');
    clearError();
  };

  const handleRename = async (id: string, title: string) => {
    setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, title } : c)));
    try {
      await updateConversationTitle(id, title);
    } catch {
      refreshConversations();
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteConversation(id);
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeId === id) {
        setActiveId(null);
        setMessages([]);
      }
    } catch (err) {
      setConversationError(err instanceof Error ? err.message : 'Failed to delete chat.');
    }
  };

  const handleClearConversation = async () => {
    if (!activeId) return;
    try {
      await clearConversationMessages(activeId);
      setMessages([]);
      setConversations((prev) =>
        prev.map((c) => (c.id === activeId ? { ...c, messages: [] } : c))
      );
    } catch (err) {
      setConversationError(err instanceof Error ? err.message : 'Failed to clear chat.');
    }
  };

  const runGeneration = async (conversationId: string, history: ChatMessage[], content: string) => {
    streamingAssistantRef.current = conversationId;
    await sendMessage({
      conversationId,
      history,
      content,
      onUserMessage: (m) => {
        setMessages((prev) => [...prev, m]);
      },
      onAssistantMessage: (m) => {
        setMessages((prev) => [...prev, m]);
      },
      onDelta: (text) => {
        setMessages((prev) => {
          const copy = [...prev];
          const last = copy[copy.length - 1];
          if (last && last.role === 'assistant') {
            copy[copy.length - 1] = { ...last, content: last.content + text };
          }
          return copy;
        });
      },
      onFinish: () => {
        refreshConversations().then((convs) => {
          const updated = convs.find((c) => c.id === conversationId);
          if (updated && activeId === conversationId) {
            setMessages(updated.messages);
          }
        });
        streamingAssistantRef.current = null;
      },
    });
  };

  const handleSend = async (rawText?: string) => {
    const content = (rawText ?? input).trim();
    if (!content || streaming) return;

    clearError();
    setInput('');

    let conversationId = activeId;
    let history: ChatMessage[] = [];

    if (!conversationId) {
      try {
        const conv = await createConversation(content.slice(0, 60));
        conversationId = conv.id;
        setActiveId(conversationId);
        setConversations((prev) => [conv, ...prev]);
      } catch (err) {
        setConversationError(err instanceof Error ? err.message : 'Failed to create chat.');
        return;
      }
    } else {
      history = messages;
    }

    await runGeneration(conversationId, history, content);
  };

  const handleRegenerate = async () => {
    if (streaming || !activeId) return;
    const lastUserIndex = [...messages].reverse().findIndex((m) => m.role === 'user');
    if (lastUserIndex === -1) return;
    const idx = messages.length - 1 - lastUserIndex;
    const content = messages[idx].content;
    const history = messages.slice(0, idx);

    // remove trailing assistant message(s) from the UI before regenerating
    setMessages([...history, { id: generateId(), role: 'user', content, createdAt: new Date().toISOString() }]);
    await runGeneration(activeId, history, content);
  };

  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onToggle={() => setSidebarOpen((v) => !v)}
        conversations={conversations}
        activeId={activeId}
        onSelect={handleSelectConversation}
        onNewChat={handleNewChat}
        onRename={handleRename}
        onDelete={handleDelete}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-2 px-4 py-2 md:justify-end">
          <h2 className="truncate text-sm font-medium text-muted-foreground md:hidden">
            {activeConversation?.title ?? 'Zyinh'}
          </h2>
          {activeId && (
            <button
              onClick={handleClearConversation}
              className="rounded-lg px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              Clear conversation
            </button>
          )}
        </header>

        {conversationError && (
          <div className="mx-4 mb-2 flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-2 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span className="flex-1">{conversationError}</span>
            <button
              onClick={() => setConversationError(null)}
              className="shrink-0 rounded p-0.5 hover:bg-destructive/20"
              aria-label="Dismiss error"
            >
              &times;
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            <div className="flex h-full items-center justify-center">
              <WelcomeScreen onPromptSelect={(p) => handleSend(p)} />
            </div>
          ) : (
            <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-6">
              {loadingHistory && <p className="text-center text-sm text-muted-foreground">Loading...</p>}
              {messages.map((m, i) => (
                <MessageBubble
                  key={m.id}
                  message={m}
                  isLast={i === messages.length - 1}
                  streaming={streaming}
                  onRegenerate={handleRegenerate}
                />
              ))}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        <div className="px-4 pb-4">
          <ChatInput
            value={input}
            onChange={setInput}
            onSubmit={() => handleSend()}
            streaming={streaming}
            onStop={stopGeneration}
            error={error}
            onDismissError={clearError}
          />
        </div>
      </main>
    </div>
  );
}
