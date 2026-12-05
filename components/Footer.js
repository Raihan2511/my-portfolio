import { SITE } from '../lib/site';

export default function Footer() {
  return (
    <footer className="border-t border-zinc-200 dark:border-white/5">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 text-sm text-zinc-500 sm:flex-row sm:justify-between sm:px-8">
        {/* The page is prerendered at build time, so the build's year can differ from the
            visitor's after New Year; let React keep the browser's value without an error. */}
        <p suppressHydrationWarning>
          © {new Date().getFullYear()} {SITE.name}
        </p>
        <p>Built with Next.js, Tailwind CSS and three.js</p>
      </div>
    </footer>
  );
}
