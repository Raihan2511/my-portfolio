import Image from 'next/image';
import { FileText, Search } from 'lucide-react';
import SocialLinks from './SocialLinks';
import ThemeToggle from './ThemeToggle';
import { useActiveSection, useScrollProgress } from '../lib/hooks';
import { PALETTE_OPEN, emit } from '../lib/events';
import { NAV_LINKS, SITE } from '../lib/site';

// Desktop navigation (lg and up): a fixed left sidebar that keeps who you are in view — photo,
// name, role, availability, socials and résumé — with the sections on a vertical track that
// fills as you scroll, and search + theme at the bottom (D also toggles the theme). The content is offset
// with lg:pl-60 in pages/index.js; below lg, Intro.js shows the links instead.
export default function Sidebar() {
  const active = useActiveSection();
  const progressRef = useScrollProgress('y');

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col overflow-y-auto border-r border-zinc-200 bg-zinc-50/80 px-6 py-7 backdrop-blur lg:flex dark:border-white/5 dark:bg-zinc-900/40">
      <div className="flex flex-col items-center text-center">
        <a href="#top" className="relative block h-20 w-20 overflow-hidden rounded-2xl ring-1 ring-zinc-200 dark:ring-white/10">
          <Image src={SITE.photo} alt={`Photo of ${SITE.name}`} fill sizes="80px" className="object-cover" priority />
        </a>
        <p className="mt-3 text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">{SITE.name}</p>
        <p className="text-xs text-zinc-500">
          {SITE.role} · {SITE.company}
        </p>
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-zinc-200 px-2.5 py-1 text-[11px] text-zinc-600 dark:border-white/10 dark:text-zinc-300">
          <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-60 motion-reduce:hidden" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-teal-500" />
          </span>
          Open to opportunities
        </p>
        <SocialLinks className="mt-4" />
        <a
          href={SITE.resume}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-teal-700 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-teal-300"
        >
          <FileText className="h-4 w-4" aria-hidden="true" />
          Résumé
        </a>
      </div>

      <nav aria-label="Sections" className="mt-7 border-t border-zinc-200 pt-6 dark:border-white/10">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400 dark:text-zinc-500">~/portfolio</p>
        <div className="relative mt-3 pl-6">
          <span aria-hidden="true" className="absolute bottom-2 left-0 top-2 w-px bg-zinc-200 dark:bg-white/10" />
          <span
            ref={progressRef}
            aria-hidden="true"
            className="absolute bottom-2 left-0 top-2 w-px origin-top scale-y-0 bg-teal-600 dark:bg-teal-400"
          />
          <ul className="space-y-0.5">
            {NAV_LINKS.map(({ id, label }, i) => {
              const isActive = active === id;
              return (
                <li key={id} className="relative">
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute -left-[27px] top-1/2 h-[7px] w-[7px] -translate-y-1/2 rounded-full bg-teal-500 ring-4 ring-teal-500/20"
                    />
                  )}
                  <a href={`#${id}`} aria-current={isActive ? 'true' : undefined} className="group flex items-baseline gap-3 py-1.5 text-sm">
                    <span className={`font-mono text-[11px] transition-colors ${isActive ? 'text-teal-700 dark:text-teal-400' : 'text-zinc-400 dark:text-zinc-600'}`}>
                      0{i + 1}
                    </span>
                    <span
                      className={`transition-[color,transform] duration-300 ${
                        isActive
                          ? 'translate-x-1 font-medium text-zinc-900 dark:text-zinc-100'
                          : 'text-zinc-500 group-hover:translate-x-1 group-hover:text-zinc-900 dark:text-zinc-400 dark:group-hover:text-zinc-100'
                      }`}
                    >
                      {label}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      <div className="mt-auto space-y-3">
        <button
          type="button"
          onClick={() => emit(PALETTE_OPEN)}
          className="flex w-full items-center justify-between rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-500 transition hover:border-zinc-900 hover:text-zinc-900 dark:border-white/15 dark:text-zinc-400 dark:hover:border-white/40 dark:hover:text-zinc-100"
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            Search
          </span>
          <kbd className="font-mono text-[11px]">⌘K</kbd>
        </button>
        <div className="flex items-center justify-between text-xs text-zinc-500">
          <span>
            Press <kbd className="rounded border border-zinc-300 px-1 font-mono text-[10px] dark:border-white/15">D</kbd> for theme
          </span>
          <ThemeToggle />
        </div>
      </div>
    </aside>
  );
}
