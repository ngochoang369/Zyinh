import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { ThemeProvider } from 'next-themes';
import { SettingsProvider } from '@/hooks/use-settings';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Zyinh AI — Intelligent conversations',
  description:
    'Zyinh is a fast, elegant AI assistant powered by Google Gemini. Chat, brainstorm, write and code.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <SettingsProvider>{children}</SettingsProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
