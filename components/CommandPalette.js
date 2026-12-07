import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  Briefcase,
  Check,
  Copy,
  CornerDownLeft,
  FileText,
  FolderGit2,
  GraduationCap,
  Layers,
  Mail,
  Search,
  User,
  Send,
  SunMoon,
} from 'lucide-react';
import { FaGithub, FaLinkedin, FaXTwitter } from 'react-icons/fa6';
import { toggleTheme } from './ThemeToggle';
import { PALETTE_OPEN } from '../lib/events';
import { SITE } from '../lib/site';

// ⌘K / Ctrl+K command palette: jump to a section, copy the email, switch theme or open a
// link. Opened from the keyboard or with PALETTE_OPEN (the sidebar button). Also owns the
// global D shortcut that switches the theme.

const go = (id) => () => {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
};
const open = (url) => () => window.open(url, '_blank', 'noopener,noreferrer');

const COMMANDS = [
  { group: 'Go to', label: 'Top', icon: ArrowUp, run: go('top') },
  { group: 'Go to', label: 'About', icon: User, run: go('about') },
  { group: 'Go to', label: 'Experience', icon: Briefcase, run: go('experience') },
  { group: 'Go to', label: 'Projects', icon: FolderGit2, run: go('projects') },
  { group: 'Go to', label: 'Skills', icon: Layers, run: go('skills') },
  { group: 'Go to', label: 'Education', icon: GraduationCap, run: go('education') },
  { group: 'Go to', label: 'Contact', icon: Send, run: go('contact') },
  { group: 'Actions', label: 'Copy email address', icon: Copy, copy: SITE.email },
  { group: 'Actions', label: 'Switch light / dark theme', icon: SunMoon, run: toggleTheme },
  { group: 'Links', label: 'Résumé', icon: FileText, run: open(SITE.resume) },
  { group: 'Links', label: 'GitHub', icon: FaGithub, run: open(SITE.github) },
  { group: 'Links', label: 'LinkedIn', icon: FaLinkedin, run: open(SITE.linkedin) },
  { group: 'Links', label: 'X', icon: FaXTwitter, run: open(SITE.x) },
  { group: 'Links', label: 'Send an email', icon: Mail, run: () => { window.location.href = `mailto:${SITE.email}`; } },
];

export default function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const returnFocus = useRef(null);

  const show = () => {
    returnFocus.current = document.activeElement;
    setQuery('');
    setSelected(0);
    setCopied(false);
    setIsOpen(true);
  };
  const close = () => {
    setIsOpen(false);
    if (returnFocus.current && returnFocus.current.focus) returnFocus.current.focus();
  };

  // Global shortcut and the open event; the latest handlers are read through a ref so the
  // listeners stay stable.
  const latest = useRef({ show, close, isOpen });
  useEffect(() => {
    latest.current = { show, close, isOpen };
  });
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (latest.current.isOpen) latest.current.close();
        else latest.current.show();
        return;
      }
      // D switches the theme, unless the visitor is typing or holding a modifier
      const typing = e.target.closest && e.target.closest('input, textarea, select, [contenteditable="true"]');
      if (e.key.toLowerCase() === 'd' && !e.metaKey && !e.ctrlKey && !e.altKey && !typing && !latest.current.isOpen) {
        toggleTheme();
      }
    };
    const onOpen = () => latest.current.show();
    window.addEventListener('keydown', onKey);
    window.addEventListener(PALETTE_OPEN, onOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener(PALETTE_OPEN, onOpen);
    };
  }, []);

  useEffect(() => {
    if (isOpen && inputRef.current) inputRef.current.focus();
  }, [isOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COMMANDS;
    return COMMANDS.filter((c) => `${c.group} ${c.label}`.toLowerCase().includes(q));
  }, [query]);

  // Keep the highlighted row in view
  useEffect(() => {
    const row = listRef.current && listRef.current.querySelector('[aria-selected="true"]');
    if (row) row.scrollIntoView({ block: 'nearest' });
  }, [selected, isOpen]);

  const choose = async (command) => {
    if (!command) return;
    if (command.copy) {
      try {
        await navigator.clipboard.writeText(command.copy);
        setCopied(true);
        setTimeout(close, 700);
      } catch {
        close();
      }
      return;
    }
    close();
    command.run();
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelected((i) => (results.length ? (i + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelected((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      choose(results[selected]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'Tab') {
      e.preventDefault(); // focus stays in the dialog
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center px-4 pt-[14vh]">
      <div aria-hidden="true" onClick={close} className="absolute inset-0 bg-zinc-950/40 backdrop-blur-sm dark:bg-black/60" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onKeyDown={onKeyDown}
        className="relative w-full max-w-lg overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xl motion-safe:animate-rise motion-safe:[animation-duration:0.25s] dark:border-white/10 dark:bg-zinc-900"
      >
        <div className="flex items-center gap-3 border-b border-zinc-200 px-4 dark:border-white/10">
          <Search className="h-4 w-4 text-zinc-400" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelected(0);
            }}
            placeholder="Type a command or search…"
            aria-label="Search commands"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={results[selected] ? `palette-${results[selected].label}` : undefined}
            className="h-12 flex-1 bg-transparent text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-white"
          />
          <kbd className="rounded border border-zinc-200 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 dark:border-white/10">esc</kbd>
        </div>

        <ul id="palette-list" ref={listRef} role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
          {results.length === 0 && <li className="px-3 py-6 text-center text-sm text-zinc-500">No matching command</li>}
          {results.map((command, i) => {
            const Icon = command.copy && copied ? Check : command.icon;
            const header = i === 0 || results[i - 1].group !== command.group ? command.group : null;
            return (
              <li key={command.label} role="presentation">
                {header && <p className="px-3 pb-1 pt-3 font-mono text-[10px] uppercase tracking-wider text-zinc-400">{header}</p>}
                <div
                  id={`palette-${command.label}`}
                  role="option"
                  aria-selected={i === selected}
                  onMouseMove={() => setSelected(i)}
                  onClick={() => choose(command)}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${
                    i === selected ? 'bg-teal-50 text-teal-900 dark:bg-teal-400/10 dark:text-teal-200' : 'text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  <Icon className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                  <span className="flex-1">{command.copy && copied ? 'Copied!' : command.label}</span>
                  {i === selected && <CornerDownLeft className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
