'use client';

import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Search,
  Settings,
  Plus,
  MessageSquare,
  MoreHorizontal,
  Pencil,
  Trash2,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useState } from 'react';
import { Conversation } from '@/lib/types';
import { cn } from '@/lib/utils';
import { ZyinhLogo, ZyinhWordmark } from '@/components/zyinh-logo';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  onToggle: () => void;
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNewChat: () => void;
  onRename: (id: string, title: string) => void;
  onDelete: (id: string) => void;
}

export function Sidebar({
  open,
  onClose,
  onToggle,
  conversations,
  activeId,
  onSelect,
  onNewChat,
  onRename,
  onDelete,
}: SidebarProps) {
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const router = useRouter();
  const pathname = usePathname();

  const filtered = conversations.filter((c) =>
    c.title.toLowerCase().includes(query.toLowerCase())
  );

  const submitRename = async (id: string) => {
    const title = renameValue.trim();
    setRenamingId(null);
    if (title) {
      await onRename(id, title);
    }
  };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r bg-background transition-transform duration-200 ease-in-out md:relative md:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full md:hidden'
        )}
      >
        <div className="flex items-center justify-between px-3 py-3">
          <Link href="/" className="flex items-center gap-2.5 px-1">
            <ZyinhLogo />
            <ZyinhWordmark />
          </Link>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Close sidebar"
            onClick={onClose}
            className="text-muted-foreground"
          >
            <PanelLeftClose className="h-5 w-5" />
          </Button>
        </div>

        <div className="space-y-1 px-3">
          <Button
            variant="outline"
            className="w-full justify-start gap-2 rounded-xl"
            onClick={onNewChat}
          >
            <Plus className="h-4 w-4" />
            New Chat
          </Button>

          {searchOpen ? (
            <Input
              autoFocus
              placeholder="Search chats..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onBlur={() => {
                if (!query) setSearchOpen(false);
              }}
              className="rounded-xl"
            />
          ) : (
            <Button
              variant="ghost"
              className="w-full justify-start gap-2 rounded-xl text-muted-foreground"
              onClick={() => setSearchOpen(true)}
            >
              <Search className="h-4 w-4" />
              Search Chats
            </Button>
          )}
        </div>

        <nav className="mt-4 flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
          <p className="px-2 pb-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Recent
          </p>
          {filtered.length === 0 && (
            <p className="px-2 py-3 text-sm text-muted-foreground">
              {query ? 'No chats found.' : 'No conversations yet.'}
            </p>
          )}
          {filtered.map((conv) => (
            <div
              key={conv.id}
              className={cn(
                'group flex items-center gap-2 rounded-xl px-2.5 py-2 text-sm transition-colors',
                conv.id === activeId
                  ? 'bg-secondary text-foreground'
                  : 'text-muted-foreground hover:bg-secondary/60 hover:text-foreground'
              )}
            >
              <MessageSquare className="h-4 w-4 shrink-0 opacity-60" />
              {renamingId === conv.id ? (
                <Input
                  autoFocus
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  onBlur={() => submitRename(conv.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') submitRename(conv.id);
                    if (e.key === 'Escape') setRenamingId(null);
                  }}
                  className="h-6 rounded-md px-1 py-0 text-sm"
                />
              ) : (
                <button
                  className="flex-1 truncate text-left"
                  onClick={() => {
                    onSelect(conv.id);
                    if (window.innerWidth < 768) onClose();
                  }}
                  title={conv.title}
                >
                  {conv.title}
                </button>
              )}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    className="rounded-md p-1 opacity-0 transition-opacity hover:bg-accent focus:opacity-100 group-hover:opacity-100"
                    aria-label={`Options for ${conv.title}`}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      setRenamingId(conv.id);
                      setRenameValue(conv.title);
                    }}
                  >
                    <Pencil className="mr-2 h-4 w-4" />
                    Rename
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(conv.id);
                    }}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ))}
        </nav>

        <div className="flex items-center justify-between border-t px-3 py-2">
          <Button
            variant="ghost"
            size="sm"
            className="gap-2 text-muted-foreground"
            onClick={() => {
              router.push('/settings');
              if (window.innerWidth < 768) onClose();
            }}
          >
            <Settings className="h-4 w-4" />
            Settings
          </Button>
          <ThemeToggle />
        </div>
      </aside>

      {!open && (
        <Button
          variant="ghost"
          size="icon"
          aria-label="Open sidebar"
          onClick={onToggle}
          className="fixed left-3 top-3 z-30 text-muted-foreground md:left-4"
        >
          <PanelLeftOpen className="h-5 w-5" />
        </Button>
      )}
    </>
  );
}
