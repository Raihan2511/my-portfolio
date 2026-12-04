import { SITE } from '../lib/site';

export default function Footer() {
  return (
    <footer className="py-10 text-sm text-zinc-500">
      © {new Date().getFullYear()} {SITE.name} · Built with Next.js and Tailwind CSS
    </footer>
  );
}
