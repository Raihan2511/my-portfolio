import Head from 'next/head';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { SITE } from '../lib/site';

// Shown for any unknown path, in the site's own styling instead of the Next.js default.
export default function NotFound() {
  return (
    <>
      <Head>
        <title>{`Page not found — ${SITE.name}`}</title>
      </Head>
      <main className="bg-grid relative flex min-h-[100svh] items-center justify-center overflow-hidden px-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[28rem] w-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal-400/15 blur-3xl dark:bg-teal-400/10"
        />
        <div className="relative max-w-md text-center">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-teal-700 dark:text-teal-400">404 · not found</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl dark:text-white">Lost in the latent space</h1>
          <p className="mt-4 leading-relaxed text-zinc-600 dark:text-zinc-400">
            This page doesn&apos;t exist — no agent could retrieve it. The rest of the portfolio is one click away.
          </p>
          <pre className="mx-auto mt-6 w-fit rounded-lg border border-zinc-200 bg-white/80 px-4 py-2 text-left font-mono text-[12px] text-zinc-500 dark:border-white/10 dark:bg-zinc-950/70">
            <span className="text-teal-700 dark:text-teal-400">retriever</span> 0 results · confidence 0.00
          </pre>
          <Link
            href="/"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-3 text-sm font-medium text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to portfolio
          </Link>
        </div>
      </main>
    </>
  );
}
