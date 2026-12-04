'use client';
import { useEffect, useSyncExternalStore } from 'react';
import { Moon, Sun } from 'lucide-react';

// The theme lives in localStorage ('light' | 'dark'); with nothing saved it follows the
// system setting. Reading it through useSyncExternalStore (instead of copying it into state
// inside an effect) keeps every ThemeToggle on the page in sync — Header.js renders one for
// desktop and one for mobile. pages/_document.js applies the same rule before first paint,
// so the page does not flash light before switching to dark.
const listeners = new Set();
const DARK_QUERY = '(prefers-color-scheme: dark)';

function subscribe(callback) {
  listeners.add(callback);
  const media = window.matchMedia(DARK_QUERY);
  window.addEventListener('storage', callback); // changes made in other tabs
  media.addEventListener('change', callback); // system theme changes
  return () => {
    listeners.delete(callback);
    window.removeEventListener('storage', callback);
    media.removeEventListener('change', callback);
  };
}

function getSnapshot() {
  const saved = localStorage.getItem('theme');
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light';
}

const getServerSnapshot = () => 'light';

export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const toggleTheme = () => {
    localStorage.setItem('theme', theme === 'dark' ? 'light' : 'dark');
    listeners.forEach((listener) => listener());
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
      className="rounded-md p-2 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
    >
      {theme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
    </button>
  );
}
