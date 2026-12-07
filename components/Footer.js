import { SITE } from '../lib/site';

export default function Footer() {
  return (
    <footer className="max-w-md pb-16 text-sm leading-relaxed text-zinc-500 sm:pb-0">
      {/* The page is prerendered at build time, so the build's year can differ from the
          visitor's after New Year; let React keep the browser's value without an error. */}
      <p suppressHydrationWarning>
        © {new Date().getFullYear()} {SITE.name}. Designed and built by me with Next.js and Tailwind CSS.
      </p>
    </footer>
  );
}
