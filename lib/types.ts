export type Role = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: Role;
  content: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export type Theme = 'light' | 'dark';

export interface Settings {
  model: string;
  systemPrompt: string;
}

export const GEMINI_MODELS = [
  { id: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash', description: 'Fast, versatile, great for everyday tasks' },
  { id: 'gemini-2.0-flash-lite', label: 'Gemini 2.0 Flash Lite', description: 'Fastest and most cost-efficient' },
  { id: 'gemini-1.5-flash', label: 'Gemini 1.5 Flash', description: 'Balanced performance and speed' },
  { id: 'gemini-1.5-pro', label: 'Gemini 1.5 Pro', description: 'Most capable for complex reasoning' },
] as const;

export const DEFAULT_SETTINGS: Settings = {
  model: 'gemini-2.0-flash',
  systemPrompt: 'You are Zyinh, an intelligent, warm and helpful AI assistant. Format answers in clean Markdown when it improves readability.',
};

export const SUGGESTED_PROMPTS = [
  { icon: 'sparkles', title: 'Brainstorm ideas', prompt: 'Help me brainstorm 10 creative names for a coffee shop.' },
  { icon: 'code', title: 'Write code', prompt: 'Write a TypeScript function that debounces another function.' },
  { icon: 'pen', title: 'Draft an email', prompt: 'Draft a polite follow-up email after a job interview.' },
  { icon: 'book', title: 'Explain a topic', prompt: 'Explain how neural networks learn, in simple terms.' },
];
