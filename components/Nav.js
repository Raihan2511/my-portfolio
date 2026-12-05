import { useEffect, useRef, useState } from 'react';
import { Command, FileText, Menu, X } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { PALETTE_OPEN, emit } from '../lib/events';
import { NAV_LINKS, SITE } from '../lib/site';

// Highlights the section currently in view: the last one whose top has scrolled past
// 35% of the viewport (none while the hero is showing), or the final one at the bottom.
function useActiveSection() {
  const [active, setActive] = useState(null);

  useEffect(() => {
    const update = () => {
      const line = window.innerHeight * 0.35;
      let current = null;
      for (const { id } of NAV_LINKS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (atBottom) current = NAV_LINKS[NAV_LINKS.length - 1].id;
      setActive(current);
    };
    const frame = requestAnimationFrame(update);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return active;
}

// A thin line under the nav that fills as the page scrolls; written straight to the DOM.
function useScrollProgress() {
  const ref = useRef(null);
  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (ref.current) ref.current.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  return ref;
}

export default function Nav() {
  const active = useActiveSection();
  const progressRef = useScrollProgress();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-zinc-200/70 bg-white/70 backdrop-blur-xl dark:border-white/5 dark:bg-zinc-950/60">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <a href="#top" className="group flex items-center gap-2.5 font-semibold tracking-tight text-zinc-900 dark:text-white">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-teal-700 font-mono text-xs text-white dark:bg-teal-400 dark:text-zinc-950">
            RU
          </span>
          <span className="hidden sm:inline">{SITE.name}</span>
        </a>

        <nav aria-label="Sections" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV_LINKS.map(({ id, label }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={active === id ? 'true' : undefined}
                  className={`rounded-md px-3 py-2 text-sm transition-colors ${
                    active === id
                      ? 'text-teal-700 dark:text-teal-300'
                      : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                  }`}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => emit(PALETTE_OPEN)}
            aria-label="Open command palette"
            title="Command palette (⌘K)"
            className="mr-1 hidden items-center gap-1.5 rounded-md border border-zinc-300 px-2 py-1.5 font-mono text-xs text-zinc-500 transition hover:border-zinc-900 hover:text-zinc-900 lg:inline-flex dark:border-white/15 dark:text-zinc-400 dark:hover:border-white/40 dark:hover:text-white"
          >
            <Command className="h-3.5 w-3.5" aria-hidden="true" />K
          </button>
          <a
            href={SITE.resume}
            target="_blank"
            rel="noopener noreferrer"
            className="mr-1 hidden items-center gap-1.5 rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-800 transition hover:border-zinc-900 sm:inline-flex dark:border-white/15 dark:text-zinc-100 dark:hover:border-white/40"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            Résumé
          </a>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            className="rounded-md p-2 text-zinc-600 hover:bg-zinc-100 md:hidden dark:text-zinc-300 dark:hover:bg-white/10"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <div
        ref={progressRef}
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-gradient-to-r from-teal-600 to-teal-400 dark:from-teal-400 dark:to-teal-200"
      />

      {menuOpen && (
        <nav aria-label="Sections" className="border-t border-zinc-200 bg-white px-5 py-3 md:hidden dark:border-white/10 dark:bg-zinc-950">
          <ul>
            {NAV_LINKS.map(({ id, label }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  onClick={() => setMenuOpen(false)}
                  className="block py-2.5 text-sm text-zinc-700 hover:text-teal-700 dark:text-zinc-300 dark:hover:text-teal-300"
                >
                  {label}
                </a>
              </li>
            ))}
            <li>
              <a
                href={SITE.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 py-2.5 text-sm font-medium text-zinc-900 dark:text-white"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                Résumé
              </a>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
