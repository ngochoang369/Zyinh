'use client';

import { useEffect, useRef } from 'react';
import { SendHorizonal, Square, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface ChatInputProps {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  streaming: boolean;
  onStop: () => void;
  error: string | null;
  onDismissError: () => void;
}

export function ChatInput({
  value,
  onChange,
  onSubmit,
  streaming,
  onStop,
  error,
  onDismissError,
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !streaming) onSubmit();
    }
  };

  return (
    <div className="w-full">
      {error && (
        <div className="mx-auto mb-2 flex max-w-3xl items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span className="flex-1">{error}</span>
          <button
            onClick={onDismissError}
            className="shrink-0 rounded p-0.5 hover:bg-destructive/20"
            aria-label="Dismiss error"
          >
            &times;
          </button>
        </div>
      )}

      <div
        className={cn(
          'mx-auto flex max-w-3xl items-end gap-2 rounded-3xl border bg-card p-2 shadow-lg transition-shadow focus-within:shadow-xl'
        )}
      >
        <textarea
          ref={textareaRef}
          value={value}
          rows={1}
          placeholder="Reply to Zyinh..."
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          className="max-h-[200px] flex-1 resize-none bg-transparent px-3 py-2.5 text-[15px] leading-relaxed outline-none placeholder:text-muted-foreground"
        />
        {streaming ? (
          <Button
            size="icon"
            onClick={onStop}
            aria-label="Stop generating"
            className="h-10 w-10 shrink-0 rounded-full"
            variant="secondary"
          >
            <Square className="h-4 w-4 fill-current" />
          </Button>
        ) : (
          <Button
            size="icon"
            onClick={() => value.trim() && onSubmit()}
            disabled={!value.trim()}
            aria-label="Send message"
            className="h-10 w-10 shrink-0 rounded-full"
          >
            <SendHorizonal className="h-4 w-4" />
          </Button>
        )}
      </div>
      <p className="mx-auto mt-2 max-w-3xl px-2 text-center text-xs text-muted-foreground">
        Zyinh can make mistakes. Enter to send, Shift + Enter for a new line.
      </p>
    </div>
  );
}
