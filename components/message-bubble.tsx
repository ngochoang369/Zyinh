'use client';

import { useState } from 'react';
import { Check, Copy, RefreshCw, User } from 'lucide-react';
import { ChatMessage } from '@/lib/types';
import { cn } from '@/lib/utils';
import { MarkdownRenderer } from '@/components/markdown-renderer';
import { ZyinhLogo } from '@/components/zyinh-logo';
import { Button } from '@/components/ui/button';

interface MessageBubbleProps {
  message: ChatMessage;
  isLast: boolean;
  streaming: boolean;
  onRegenerate?: () => void;
}

export function MessageBubble({ message, isLast, streaming, onRegenerate }: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable
    }
  };

  if (isUser) {
    return (
      <div className="group animate-fade-up flex justify-end">
        <div className="flex max-w-[85%] items-end gap-2 sm:max-w-[75%]">
          <button
            onClick={handleCopy}
            aria-label="Copy message"
            className="mb-1 rounded-md p-1.5 text-muted-foreground opacity-0 transition-opacity hover:text-foreground focus:opacity-100 group-hover:opacity-100"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          </button>
          <div className="rounded-3xl rounded-br-lg bg-primary px-4 py-3 text-primary-foreground shadow-sm">
            <p className="whitespace-pre-wrap text-[15px] leading-relaxed">{message.content}</p>
          </div>
          <div className="mb-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary">
            <User className="h-4 w-4 text-secondary-foreground" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="group animate-fade-up flex gap-3">
      <ZyinhLogo className="mt-0.5 h-8 w-8" />
      <div className="min-w-0 flex-1">
        {message.content ? (
          <MarkdownRenderer content={message.content} />
        ) : streaming ? (
          <div className="flex items-center gap-1.5 py-2">
            <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/50 [animation-delay:0ms]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/50 [animation-delay:150ms]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/50 [animation-delay:300ms]" />
          </div>
        ) : null}
        {message.content && !streaming && (
          <div className="mt-1 flex items-center gap-1 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopy}
              className="h-8 gap-1.5 px-2 text-muted-foreground hover:text-foreground"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </Button>
            {isLast && onRegenerate && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onRegenerate}
                className="h-8 gap-1.5 px-2 text-muted-foreground hover:text-foreground"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Regenerate
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
