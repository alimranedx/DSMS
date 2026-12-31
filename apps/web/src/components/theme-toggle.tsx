'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from './theme-provider';

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle light or dark theme"
      className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border surface text-muted hover:text-brand-600 dark:hover:text-brand-400 transition ${className}`}
    >
      {theme === 'dark' ? <Sun className="h-4 w-4 text-gold-400" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
