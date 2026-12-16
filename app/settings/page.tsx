'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Cpu, KeyRound, Sparkles } from 'lucide-react';
import { Sidebar } from '@/components/sidebar';
import { ZyinhLogo, ZyinhWordmark } from '@/components/zyinh-logo';
import { ThemeToggle } from '@/components/theme-toggle';
import { useSettings } from '@/hooks/use-settings';
import { GEMINI_MODELS, Settings as SettingsType } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Conversation,
} from '@/lib/types';
import { listConversations } from '@/lib/db';

export default function SettingsPage() {
  const { settings, updateSettings } = useSettings();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [draft, setDraft] = useState<SettingsType>(settings);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    listConversations().then(setConversations).catch(() => setConversations([]));
  }, []);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const handleSave = () => {
    updateSettings(draft);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      <Sidebar
        open={false}
        onClose={() => undefined}
        onToggle={() => undefined}
        conversations={conversations}
        activeId={null}
        onSelect={() => undefined}
        onNewChat={() => undefined}
        onRename={async () => undefined}
        onDelete={async () => undefined}
      />

      <main className="flex-1 overflow-y-auto">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b bg-background/80 px-4 py-3 backdrop-blur">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" asChild aria-label="Back to chat">
              <Link href="/">
                <ArrowLeft className="h-5 w-5" />
              </Link>
            </Button>
            <div className="flex items-center gap-2">
              <ZyinhLogo className="h-7 w-7" />
              <ZyinhWordmark className="text-base" />
            </div>
          </div>
          <ThemeToggle />
        </header>

        <div className="mx-auto max-w-2xl space-y-8 px-4 py-8">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
            <p className="mt-1 text-muted-foreground">
              Configure how Zyinh thinks and responds.
            </p>
          </div>

          <section className="space-y-4 rounded-2xl border bg-card p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <Cpu className="h-5 w-5 text-primary" />
              <h2 className="font-medium">Model</h2>
            </div>
            <RadioGroup
              value={draft.model}
              onValueChange={(v) => setDraft((d) => ({ ...d, model: v }))}
              className="gap-3"
            >
              {GEMINI_MODELS.map((m) => (
                <Label
                  key={m.id}
                  htmlFor={`model-${m.id}`}
                  className="flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors hover:bg-secondary/50 has-[[data-state=checked]]:border-primary"
                >
                  <RadioGroupItem value={m.id} id={`model-${m.id}`} className="mt-0.5" />
                  <div>
                    <p className="font-medium leading-tight">{m.label}</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">{m.description}</p>
                  </div>
                </Label>
              ))}
            </RadioGroup>
          </section>

          <section className="space-y-4 rounded-2xl border bg-card p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <h2 className="font-medium">System prompt</h2>
            </div>
            <Textarea
              value={draft.systemPrompt}
              onChange={(e) => setDraft((d) => ({ ...d, systemPrompt: e.target.value }))}
              rows={4}
              placeholder="Describe how Zyinh should behave..."
            />
            <p className="text-sm text-muted-foreground">
              This instruction shapes Zyinh&apos;s personality and response style.
            </p>
          </section>

          <section className="space-y-4 rounded-2xl border bg-card p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-primary" />
              <h2 className="font-medium">API configuration</h2>
            </div>
            <div className="space-y-2">
              <Label htmlFor="api-key">Gemini API key</Label>
              <Input id="api-key" value="••••••••••••••••••••" disabled />
            </div>
            <p className="text-sm text-muted-foreground">
              Your Gemini API key is stored securely on the server as an edge function
              secret and is never exposed to the browser. To change it, update the{' '}
              <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">GEMINI_API_KEY</code>{' '}
              secret in your Supabase project settings.
            </p>
          </section>

          <div className="flex items-center gap-3">
            <Button onClick={handleSave}>Save changes</Button>
            {saved && (
              <span className="text-sm font-medium text-primary">Saved!</span>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
