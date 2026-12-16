'use client';

import { cn } from '@/lib/utils';

export function ZyinhLogo({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 via-teal-600 to-slate-800 shadow-md',
        className
      )}
      aria-label="Zyinh logo"
    >
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
        <path
          d="M5 6.5C5 5.7 5.7 5 6.5 5H17.2C18 5 18.5 6 17.9 6.6L8.5 17.4H17.5C18.3 17.4 19 18.1 19 18.9C19 19.7 18.3 20.4 17.5 20.4H6.3C5.4 20.4 4.9 19.3 5.5 18.7L14.9 7.9H6.5C5.7 7.9 5 7.3 5 6.5Z"
          fill="white"
        />
      </svg>
    </div>
  );
}

export function ZyinhWordmark({ className }: { className?: string }) {
  return (
    <span className={cn('text-lg font-semibold tracking-tight', className)}>
      Zyinh
    </span>
  );
}
