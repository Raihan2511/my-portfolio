import { useRef, useState } from 'react';
import { Check, Copy, FileText, Mail, MapPin } from 'lucide-react';
import Section from './Section';
import Reveal from './Reveal';
import SocialLinks from './SocialLinks';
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
    <Section id="contact" index="05" eyebrow="Contact" title="Let's build something that ships">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-50/60 p-8 sm:p-12 dark:border-white/10 dark:bg-zinc-950/40">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-teal-400/20 blur-3xl dark:bg-teal-400/10"
          />
          <p className="relative max-w-2xl text-lg leading-relaxed text-zinc-700 dark:text-zinc-300">
            I&apos;m open to AI/ML engineering roles and interesting collaborations — especially work on
            agentic systems, LLM applications and production AI. Email is the fastest way to reach me.
          </p>
          <div className="relative mt-8 flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${SITE.email}`}
              className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-3 text-sm font-medium text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              {SITE.email}
            </a>
            <button
              type="button"
              onClick={copyEmail}
              aria-label={copied ? 'Email address copied' : 'Copy email address'}
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 px-4 py-3 text-sm font-medium text-zinc-800 transition hover:border-zinc-900 dark:border-white/15 dark:text-zinc-100 dark:hover:border-white/40"
            >
              {copied ? <Check className="h-4 w-4 text-teal-600 dark:text-teal-400" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
              <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
            </button>
            <a
              href={SITE.resume}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 px-5 py-3 text-sm font-medium text-zinc-800 transition hover:border-zinc-900 dark:border-white/15 dark:text-zinc-100 dark:hover:border-white/40"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              Résumé
            </a>
          </div>
          <div className="relative mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
            <SocialLinks />
            <p className="inline-flex items-center gap-1.5 text-sm text-zinc-500">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              {SITE.location}
            </p>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
