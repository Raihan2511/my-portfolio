'use client';
import { useEffect, useSyncExternalStore } from 'react';
import { FaMoon, FaSun } from 'react-icons/fa';

// The theme lives in localStorage. Reading it through useSyncExternalStore (instead of
// copying it into state inside an effect) keeps every ThemeToggle on the page in sync —
// Header.js renders one for desktop and one for mobile.
const listeners = new Set();

function subscribe(callback) {
  listeners.add(callback);
  window.addEventListener('storage', callback); // changes made in other tabs
  return () => {
    listeners.delete(callback);
    window.removeEventListener('storage', callback);
  };
}

const getSnapshot = () => localStorage.getItem('theme') || 'light';
const getServerSnapshot = () => 'light';

export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const toggleTheme = () => {
    localStorage.setItem('theme', theme === 'light' ? 'dark' : 'light');
    listeners.forEach((listener) => listener());
  };

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-full bg-gray-200 dark:bg-gray-700 text-black dark:text-white hover:scale-110 transition-all duration-200"
      aria-label="Toggle Dark Mode"
    >
      {theme === 'light' ? <FaMoon size={18} /> : <FaSun size={18} />}
    </button>
  );
}
