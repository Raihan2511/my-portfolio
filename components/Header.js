import { useEffect, useState } from 'react';
import Image from 'next/image';
import { FileText, Menu, X } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import SocialLinks from './SocialLinks';
import { NAV_LINKS, SITE } from '../lib/site';

// Highlights the section currently in view: the last one whose top has scrolled past
// 30% of the viewport, or the final one once the page is scrolled to the bottom.
function useActiveSection() {
  const [active, setActive] = useState(NAV_LINKS[0].id);

  useEffect(() => {
    const update = () => {
      const line = window.innerHeight * 0.3;
      let current = NAV_LINKS[0].id;
      for (const { id } of NAV_LINKS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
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

function ResumeLink({ className = '' }) {
  return (
    <a
      href={SITE.resume}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-2 text-sm font-medium text-zinc-700 transition-colors hover:text-teal-700 dark:text-zinc-300 dark:hover:text-teal-400 ${className}`}
    >
      <FileText className="h-4 w-4" aria-hidden="true" />
      Résumé
    </a>
  );
}

export default function Header() {
  const active = useActiveSection();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      {/* ── Desktop: sticky sidebar ─────────────────────────────── */}
      <aside className="hidden lg:flex lg:w-[300px] lg:flex-shrink-0 sticky top-0 h-screen flex-col overflow-y-auto border-r border-zinc-200 px-10 py-14 dark:border-zinc-800/80">
        <Image
          src={SITE.photo}
          alt={SITE.name}
          width={88}
          height={88}
          priority
          className="h-[88px] w-[88px] rounded-full object-cover"
        />
        <h1 className="mt-6 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white">
          {SITE.name}
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{SITE.role}</p>
        <p className="text-sm text-zinc-500 dark:text-zinc-500">{SITE.affiliation}</p>

        <p className="mt-5 inline-flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
          <span className="h-1.5 w-1.5 rounded-full bg-teal-500" aria-hidden="true" />
          {SITE.availability}
        </p>

        <nav aria-label="Sections" className="mt-12 flex-1">
          <ul className="space-y-1">
            {NAV_LINKS.map(({ id, label }) => {
              const isActive = active === id;
              return (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    aria-current={isActive ? 'true' : undefined}
                    className={`group flex items-center gap-3 py-1.5 text-sm transition-colors ${
                      isActive
                        ? 'font-medium text-zinc-900 dark:text-white'
                        : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-px transition-all ${
                        isActive
                          ? 'w-8 bg-teal-600 dark:bg-teal-400'
                          : 'w-4 bg-zinc-300 group-hover:w-6 dark:bg-zinc-700'
                      }`}
                    />
                    {label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <ResumeLink />
        <div className="mt-6 flex items-center justify-between">
          <SocialLinks />
          <ThemeToggle />
        </div>
      </aside>

      {/* ── Mobile: fixed top bar + intro ───────────────────────── */}
      <header className="lg:hidden fixed inset-x-0 top-0 z-50 border-b border-zinc-200 bg-white/90 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/90">
        <div className="flex h-14 items-center justify-between px-5">
          <a href="#about" className="font-semibold tracking-tight text-zinc-900 dark:text-white">
            {SITE.name}
          </a>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              className="rounded-md p-2 text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav aria-label="Sections" className="border-t border-zinc-200 bg-white px-5 py-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <ul>
              {NAV_LINKS.map(({ id, label }) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    onClick={() => setMenuOpen(false)}
                    className="block py-2 text-sm text-zinc-700 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
            <ResumeLink className="py-2" />
          </nav>
        )}
      </header>

      {/* On mobile the sidebar is hidden, so the profile sits at the top of the page. */}
      <div className="lg:hidden px-5 pt-24 sm:px-8">
        <div className="mx-auto max-w-3xl">
          <Image
            src={SITE.photo}
            alt={SITE.name}
            width={72}
            height={72}
            priority
            className="h-[72px] w-[72px] rounded-full object-cover"
          />
          <h1 className="mt-5 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white">
            {SITE.name}
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {SITE.role} · {SITE.affiliation}
          </p>
          <p className="mt-3 inline-flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
            <span className="h-1.5 w-1.5 rounded-full bg-teal-500" aria-hidden="true" />
            {SITE.availability}
          </p>
          <div className="mt-5 flex items-center gap-6">
            <SocialLinks />
            <ResumeLink />
          </div>
        </div>
      </div>
    </>
  );
}
