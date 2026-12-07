import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import SocialLinks from './SocialLinks';
import ThemeToggle from './ThemeToggle';
import { SITE } from '../lib/site';

// Top of the content column: a greeting, role and one-line pitch. Below lg (no sidebar) it
// also shows the photo, résumé, social links and theme toggle; on desktop those are in the sidebar.
export default function Intro() {
  return (
    <header className="mb-16 flex flex-col-reverse gap-8 sm:flex-row sm:items-center sm:justify-between md:mb-28">
      <div>
        <h1 className="text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl dark:text-zinc-100">
          Hi, I&apos;m {SITE.name.split(' ')[0]}.
        </h1>
        <p className="mt-3 text-lg font-medium tracking-tight text-zinc-800 sm:text-xl dark:text-zinc-200">
          {SITE.role} at{' '}
          <a href="https://www.rezolve.com" target="_blank" rel="noopener noreferrer" className="text-teal-700 hover:underline underline-offset-4 dark:text-teal-400">
            {SITE.company}
          </a>
        </p>
        <p className="mt-4 max-w-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
          I build agentic AI and LLM systems that run in production — multi-agent orchestration, real-time voice AI,
          retrieval, and the infrastructure that keeps them reliable.
        </p>
        <p className="mt-4 inline-flex items-center gap-2 text-sm text-zinc-500">
          <span className="h-1.5 w-1.5 rounded-full bg-teal-500" aria-hidden="true" />
          {SITE.availability}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 lg:hidden">
          <a href={SITE.resume} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">
            Résumé
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </a>
          <SocialLinks />
          <ThemeToggle />
        </div>
      </div>
      <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-2xl ring-1 ring-zinc-200 sm:h-28 sm:w-28 lg:hidden dark:ring-white/10">
        <Image src={SITE.photo} alt={`Photo of ${SITE.name}`} fill sizes="128px" className="object-cover" priority />
      </div>
    </header>
  );
}
