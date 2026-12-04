import { FileText, Mail, MapPin } from 'lucide-react';
import Section from './Section';
import SocialLinks from './SocialLinks';
import { SITE } from '../lib/site';

export default function Contact() {
  return (
    <Section id="contact" title="Contact">
      <p className="max-w-2xl text-[17px] leading-relaxed text-zinc-700 dark:text-zinc-300">
        I&apos;m looking for internships and full-time roles in machine learning and AI, and I&apos;m
        always happy to talk about interesting projects. Email is the best way to reach me.
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <a
          href={`mailto:${SITE.email}`}
          className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-teal-800 dark:bg-teal-500 dark:text-zinc-950 dark:hover:bg-teal-400"
        >
          <Mail className="h-4 w-4" aria-hidden="true" />
          {SITE.email}
        </a>
        <a
          href={SITE.resume}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-md border border-zinc-300 px-5 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:border-zinc-900 dark:border-zinc-700 dark:text-zinc-200 dark:hover:border-zinc-300"
        >
          <FileText className="h-4 w-4" aria-hidden="true" />
          Résumé
        </a>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
        <SocialLinks />
        <p className="inline-flex items-center gap-1.5 text-sm text-zinc-500">
          <MapPin className="h-4 w-4" aria-hidden="true" />
          {SITE.location}
        </p>
      </div>
    </Section>
  );
}
