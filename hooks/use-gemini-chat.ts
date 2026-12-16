'use client';

import { useCallback, useRef, useState } from 'react';
import { ChatMessage, Role } from '@/lib/types';
import { generateId, insertMessage, touchConversation } from '@/lib/db';

interface UseGeminiChatOptions {
  model: string;
  systemPrompt: string;
}

interface UseGeminiChatResult {
  streaming: boolean;
  error: string | null;
  clearError: () => void;
  sendMessage: (params: {
    conversationId: string;
    history: ChatMessage[];
    content: string;
    onUserMessage: (m: ChatMessage) => void;
    onAssistantMessage: (m: ChatMessage) => void;
    onDelta: (text: string) => void;
    onFinish?: () => void;
  }) => Promise<void>;
  stopGeneration: () => void;
}

export function useGeminiChat(options: UseGeminiChatOptions): UseGeminiChatResult {
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const clearError = useCallback(() => setError(null), []);

  const stopGeneration = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setStreaming(false);
  }, []);

  const sendMessage = useCallback<UseGeminiChatResult['sendMessage']>(async (params) => {
    const { conversationId, history, content, onUserMessage, onAssistantMessage, onDelta, onFinish } = params;
    setError(null);

    const userMsg: ChatMessage = {
      id: generateId(),
      role: 'user',
      content,
      createdAt: new Date().toISOString(),
    };
    onUserMessage(userMsg);

    const assistantId = generateId();
    onAssistantMessage({ id: assistantId, role: 'assistant', content: '', createdAt: new Date().toISOString() });

    setStreaming(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await insertMessage(conversationId, 'user', content);
      touchConversation(conversationId).catch(() => undefined);

      const payloadHistory = [...history, userMsg].map((m) => ({
        role: m.role as Role,
        content: m.content,
      }));

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/gemini-chat`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({
            messages: payloadHistory,
            model: optionsRef.current.model,
            systemPrompt: optionsRef.current.systemPrompt,
          }),
          signal: controller.signal,
        }
      );

      if (!res.ok) {
        let message = `Request failed (${res.status})`;
        try {
          const data = await res.json();
          if (data?.error) message = data.error;
        } catch {
          // non-JSON error
        }
        if (res.status === 429) {
          message = 'Rate limit reached. Please wait a moment and try again.';
        }
        throw new Error(message);
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error('No response stream available.');

      const decoder = new TextDecoder();
      let full = '';
      let done = false;

      while (!done) {
        const { done: d, value } = await reader.read();
        done = d;
        if (value) {
          const chunk = decoder.decode(value, { stream: true });
          full += chunk;
          onDelta(chunk);
        }
      }

      if (full.trim()) {
        await insertMessage(conversationId, 'assistant', full);
      }
      touchConversation(conversationId).catch(() => undefined);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        // user pressed stop — keep any partial text already shown
        setStreaming(false);
        abortRef.current = null;
        onFinish?.();
        return;
      }
      const message = err instanceof Error ? err.message : 'Something went wrong.';
      setError(message);
      onDelta(`\n\n> **Error:** ${message}`);
    } finally {
      setStreaming(false);
      abortRef.current = null;
      onFinish?.();
    }
  }, []);

  return { streaming, error, clearError, sendMessage, stopGeneration };
}
