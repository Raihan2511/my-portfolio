import { useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react';
import Section from './Section';
import Reveal from './Reveal';
import { SITE } from '../lib/site';

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${SITE.email}`;
    }
  };

  return (
    <Section id="contact" index="06" label="Contact" title="Get in touch">
      <Reveal>
        <p className="leading-relaxed text-zinc-600 dark:text-zinc-400">
          I&apos;m open to AI/ML engineering roles and interesting collaborations — especially agentic systems, LLM applications
          and production AI. Email is the fastest way to reach me.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href={`mailto:${SITE.email}`}
            className="inline-flex items-center gap-2 rounded-md bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-teal-700 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-teal-300"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            {SITE.email}
          </a>
          <button
            type="button"
            onClick={copyEmail}
            aria-label={copied ? 'Email address copied' : 'Copy email address'}
            className="inline-flex items-center gap-2 rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm font-medium text-zinc-800 transition hover:border-zinc-900 dark:border-white/15 dark:text-zinc-100 dark:hover:border-white/40"
          >
            {copied ? <Check className="h-4 w-4 text-teal-600 dark:text-teal-400" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <a
            href={SITE.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1 px-2 py-2.5 text-sm font-medium text-zinc-700 hover:text-teal-700 dark:text-zinc-300 dark:hover:text-teal-400"
          >
            LinkedIn
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </a>
        </div>
      </Reveal>
    </Section>
  );
}
