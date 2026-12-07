import { ArrowDown, FileText, Mail } from 'lucide-react';
import AgentConsole from './AgentConsole';
import Magnetic from './Magnetic';
import SocialLinks from './SocialLinks';
import { SITE } from '../lib/site';

// The 3D agent network itself is drawn by the page-wide Scene (pages/index.js); this section
// holds the headline, the simulated agent console and a readability overlay.

export default function Hero() {
  return (
    <section id="top" className="relative isolate min-h-[100svh] overflow-hidden">
      {/* Soft glow behind the scene; also the fallback when WebGL is unavailable */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_70%_45%,rgba(20,184,166,0.16),transparent_55%)] dark:bg-[radial-gradient(ellipse_at_70%_45%,rgba(45,212,191,0.14),transparent_55%)]"
      />
      {/* Keeps the headline readable over the scene */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-white/70 via-white/30 to-white lg:bg-gradient-to-r lg:from-white lg:via-white/70 lg:to-transparent dark:from-zinc-950/80 dark:via-zinc-950/40 dark:to-zinc-950 lg:dark:from-zinc-950 lg:dark:via-zinc-950/70 lg:dark:to-transparent"
      />

      <div className="pointer-events-none relative mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-end px-5 pb-20 pt-28 sm:px-8 lg:justify-center lg:pb-12 lg:pt-10 xl:pb-16 xl:pt-16">
        <div className="pointer-events-auto max-w-2xl">
          <p className="animate-rise font-mono text-xs uppercase tracking-[0.25em] text-teal-700 dark:text-teal-400">
            {SITE.role} · {SITE.company}
          </p>
          <h1 className="animate-rise mt-5 text-5xl font-semibold tracking-tight text-zinc-900 [animation-delay:80ms] sm:text-7xl lg:mt-4 lg:text-6xl xl:mt-5 xl:text-7xl dark:text-white">
            {SITE.name}
          </h1>
          <p className="animate-rise mt-6 text-lg leading-relaxed lg:mt-4 xl:mt-6 text-zinc-700 [animation-delay:160ms] sm:text-xl dark:text-zinc-300">
            I build agentic AI and LLM systems that run in production — multi-agent orchestration,
            real-time voice AI, retrieval, and the infrastructure that keeps them reliable.
          </p>
          <p className="animate-rise mt-5 inline-flex items-center gap-2 text-sm text-zinc-600 [animation-delay:220ms] dark:text-zinc-400">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-teal-500" />
            </span>
            {SITE.availability}
          </p>

          <div className="animate-rise mt-9 flex flex-wrap lg:mt-6 xl:mt-9 items-center gap-3 [animation-delay:280ms]">
            <Magnetic>
              <a
                href="#projects"
                className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-3 text-sm font-medium text-white shadow-lg shadow-teal-900/20 transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
              >
                View my work
              </a>
            </Magnetic>
            <Magnetic>
              <a
                href={SITE.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white/60 px-5 py-3 text-sm font-medium text-zinc-800 backdrop-blur transition hover:border-zinc-900 dark:border-white/15 dark:bg-white/5 dark:text-zinc-100 dark:hover:border-white/40"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                Résumé
              </a>
            </Magnetic>
            <a
              href={`mailto:${SITE.email}`}
              className="inline-flex items-center gap-2 rounded-lg px-3 py-3 text-sm font-medium text-zinc-700 transition hover:text-teal-700 dark:text-zinc-300 dark:hover:text-teal-300"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              Get in touch
            </a>
          </div>

          <SocialLinks className="animate-rise mt-8 [animation-delay:340ms] lg:mt-5 xl:mt-8" />
        </div>
        <div className="pointer-events-auto mt-10 animate-rise [animation-delay:500ms] lg:mt-6 xl:absolute xl:bottom-14 xl:right-8 xl:mt-0">
          <AgentConsole />
        </div>
      </div>

      <a
        href="#experience"
        aria-label="Scroll to experience"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-zinc-400 transition hover:text-teal-600 lg:block dark:text-zinc-500 dark:hover:text-teal-300"
      >
        <ArrowDown className="h-5 w-5 animate-bounce motion-reduce:animate-none" />
      </a>
    </section>
  );
}
