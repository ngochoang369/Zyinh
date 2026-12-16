'use client';

import { Code, PenLine, BookOpen, Sparkles } from 'lucide-react';
import { SUGGESTED_PROMPTS } from '@/lib/types';

const ICONS: Record<string, React.ReactNode> = {
  sparkles: <Sparkles className="h-5 w-5" />,
  code: <Code className="h-5 w-5" />,
  pen: <PenLine className="h-5 w-5" />,
  book: <BookOpen className="h-5 w-5" />,
};

interface WelcomeScreenProps {
  onPromptSelect: (prompt: string) => void;
}

export function WelcomeScreen({ onPromptSelect }: WelcomeScreenProps) {
  return (
    <div className="animate-fade-up flex flex-col items-center justify-center px-4 py-16 text-center">
      <h1 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
        What can I help you with?
      </h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        Ask anything — from writing and brainstorming to code and explanations.
      </p>

      <div className="mt-10 grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
        {SUGGESTED_PROMPTS.map((s) => (
          <button
            key={s.title}
            onClick={() => onPromptSelect(s.prompt)}
            className="group rounded-2xl border bg-card p-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="mb-2 inline-flex rounded-lg bg-secondary p-2 text-secondary-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              {ICONS[s.icon]}
            </div>
            <p className="text-sm font-medium">{s.title}</p>
            <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">{s.prompt}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
