import { FileText, Search } from 'lucide-react';
import SocialLinks from './SocialLinks';
import ThemeToggle from './ThemeToggle';
import { useActiveSection, useScrollProgress } from '../lib/hooks';
import { DEPTH_ID, PALETTE_OPEN, STAGE_ID, emit } from '../lib/events';
import { NAV_LINKS, SITE } from '../lib/site';

// Desktop navigation (lg and up): a fixed left sidebar with the sections on a vertical track
// that fills as you scroll, and a live readout of how deep the 3D camera has travelled.
// Below lg the top bar in Nav.js is used instead.
export default function Sidebar() {
  const active = useActiveSection();
  const progressRef = useScrollProgress('y');

  return (
    <aside className="fixed inset-y-0 left-0 z-50 hidden w-60 flex-col border-r border-zinc-200/70 bg-white/70 px-6 py-7 backdrop-blur-xl lg:flex dark:border-white/5 dark:bg-zinc-950/60">
      <a href="#top" className="flex items-center gap-3">
        <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-teal-700 font-mono text-sm text-white dark:bg-teal-400 dark:text-zinc-950">
          RU
        </span>
        <span className="leading-tight">
          <span className="block font-semibold tracking-tight text-zinc-900 dark:text-white">{SITE.name}</span>
          <span className="block text-xs text-zinc-500">
            {SITE.role} · {SITE.company}
          </span>
        </span>
      </a>

      <nav aria-label="Sections" className="mt-14">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400 dark:text-zinc-500">~/portfolio</p>
        <div className="relative mt-4 pl-6">
          <span aria-hidden="true" className="absolute bottom-2 left-0 top-2 w-px bg-zinc-200 dark:bg-white/10" />
          <span
            ref={progressRef}
            aria-hidden="true"
            className="absolute bottom-2 left-0 top-2 w-px origin-top scale-y-0 bg-gradient-to-b from-teal-600 to-teal-400 dark:from-teal-400 dark:to-teal-200"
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
                  <a
                    href={`#${id}`}
                    aria-current={isActive ? 'true' : undefined}
                    className="group flex items-baseline gap-3 py-2 text-sm"
                  >
                    <span className={`font-mono text-[11px] transition-colors ${isActive ? 'text-teal-700 dark:text-teal-400' : 'text-zinc-400 dark:text-zinc-600'}`}>
                      0{i + 1}
                    </span>
                    <span
                      className={`transition-[color,transform] duration-300 ${
                        isActive
                          ? 'translate-x-1 font-medium text-zinc-900 dark:text-white'
                          : 'text-zinc-500 group-hover:translate-x-1 group-hover:text-zinc-900 dark:text-zinc-400 dark:group-hover:text-white'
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

      <div className="mt-auto space-y-4">
        <div className="rounded-md border border-zinc-200 px-3 py-2 font-mono text-[11px] dark:border-white/10" title="Where the 3D camera is">
          <p className="flex items-center justify-between text-zinc-400 dark:text-zinc-500">
            <span>depth</span>
            <span id={DEPTH_ID} className="tabular-nums text-teal-700 dark:text-teal-400">
              z 0.0
            </span>
          </p>
          <p id={STAGE_ID} className="mt-1 min-h-[2.6em] leading-snug text-zinc-600 transition-opacity duration-500 dark:text-zinc-300">
            network — agents at work
          </p>
        </div>
        <button
          type="button"
          onClick={() => emit(PALETTE_OPEN)}
          className="flex w-full items-center justify-between rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-500 transition hover:border-zinc-900 hover:text-zinc-900 dark:border-white/15 dark:text-zinc-400 dark:hover:border-white/40 dark:hover:text-white"
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            Search
          </span>
          <kbd className="font-mono text-[11px]">⌘K</kbd>
        </button>
        <a
          href={SITE.resume}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-md bg-teal-700 px-3 py-2 text-sm font-medium text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
        >
          <FileText className="h-4 w-4" aria-hidden="true" />
          Résumé
        </a>
        <div className="flex items-center justify-between">
          <SocialLinks />
          <ThemeToggle />
        </div>
      </div>
    </aside>
  );
}
