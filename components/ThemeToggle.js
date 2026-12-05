'use client';
import { useEffect, useSyncExternalStore } from 'react';
import { Moon, Sun } from 'lucide-react';

// The theme lives in localStorage ('light' | 'dark'); with nothing saved the site is dark,
// which is the design's primary look. Reading it through useSyncExternalStore (instead of
// copying it into state inside an effect) keeps every ThemeToggle on the page in sync.
// pages/_document.js applies the same rule before first paint, so there is no flash, and
// Scene.js re-colours the 3D scene when the class on <html> changes.
const listeners = new Set();

function subscribe(callback) {
  listeners.add(callback);
  window.addEventListener('storage', callback); // changes made in other tabs
  return () => {
    listeners.delete(callback);
    window.removeEventListener('storage', callback);
  };
}

function getSnapshot() {
  return localStorage.getItem('theme') === 'light' ? 'light' : 'dark';
}

const getServerSnapshot = () => 'dark';

// Exported so the command palette can switch theme too.
export function toggleTheme() {
  localStorage.setItem('theme', getSnapshot() === 'dark' ? 'light' : 'dark');
  listeners.forEach((listener) => listener());
}

export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
      className="rounded-md p-2 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
    >
      {theme === 'dark' ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
    </button>
  );
}
