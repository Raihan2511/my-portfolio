import { ArrowUpRight } from 'lucide-react';
import Section from './Section';
import Reveal from './Reveal';
import Tags from './Tags';

// Public description of the role: areas of work and tools only — no client names,
// internal product names or figures.
const ROLE = {
  company: 'Rezolve AI',
  url: 'https://www.rezolve.com',
  title: 'AI/ML Engineer',
  period: 'Jan 2026 — Present',
  summary:
    'Design, build and ship AI systems used in production — from agent orchestration to the infrastructure underneath.',
  areas: [
    ['Multi-agent systems', 'LangGraph agents that plan, call tools and hand off to specialised agents.'],
    ['Real-time voice AI', 'Pipecat and LiveKit voice agents with streaming speech-to-text, LLM reasoning and text-to-speech.'],
    ['RAG & search', 'Retrieval-augmented generation and hybrid search on Vespa, from ingestion to ranking.'],
    ['Content watermarking', 'Invisible watermarking for audio, images, video and text, building on AudioSeal and VideoSeal.'],
    ['SDKs & APIs', 'Python SDKs and FastAPI services that let products and partners integrate AI.'],
    ['AI infrastructure', 'Containerised services with Docker and Redis that keep models reliable in production.'],
  ],
  // Described by what it does, without its internal name or a code link (private repo).
  featured: {
    title: 'Tamper-evident audit trails for AI agents',
    text: 'An SDK and multi-tenant platform that record what AI agents actually did: OpenTelemetry capture filtered at the source and Ed25519-signed spans; events, Merkle batches and proof receipts stored in a distributed YugabyteDB cluster (one node per zone, three replicas); batch roots anchored on Solana with an EVM failover — so anyone holding a proof bundle can verify an event offline.',
    flow: ['span', 'event', 'yugabytedb', 'merkle', 'anchor'],
  },
  stack: ['Python', 'LangGraph', 'LangChain', 'Pipecat', 'LiveKit', 'Vespa', 'FastAPI', 'PyTorch', 'OpenTelemetry', 'YugabyteDB', 'PostgreSQL', 'Docker', 'Redis'],
};

export default function Experience() {
  return (
    <Section id="experience" index="02" label="Experience" title="Where I work">
      <Reveal>
        <article className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 dark:border-white/10 dark:bg-zinc-900/40">
          <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-teal-700 text-lg font-bold text-white dark:bg-teal-400 dark:text-zinc-950">
                R
              </span>
              <div>
                <h3 className="font-semibold leading-snug text-zinc-900 dark:text-zinc-100">
                  <a href={ROLE.url} target="_blank" rel="noopener noreferrer" className="group inline-flex items-baseline gap-1 hover:text-teal-700 dark:hover:text-teal-400">
                    {ROLE.company}
                    <ArrowUpRight className="h-3.5 w-3.5 translate-y-px transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                  </a>
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">{ROLE.title}</p>
              </div>
            </div>
            <p className="font-mono text-xs uppercase tracking-wide text-zinc-500 sm:pt-1">{ROLE.period}</p>
          </header>
          <div>
            <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{ROLE.summary}</p>

            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed">
              {ROLE.areas.map(([title, text]) => (
                <li key={title} className="flex gap-3">
                  <span className="mt-[9px] h-1 w-1 flex-shrink-0 rounded-full bg-teal-500" aria-hidden="true" />
                  <span className="text-zinc-600 dark:text-zinc-400">
                    <span className="font-medium text-zinc-900 dark:text-zinc-100">{title}.</span> {text}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-6 rounded-lg border border-zinc-200 p-4 dark:border-white/10">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-teal-700 dark:text-teal-400">Featured build</p>
              <h4 className="mt-1.5 text-sm font-medium text-zinc-900 dark:text-zinc-100">{ROLE.featured.title}</h4>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{ROLE.featured.text}</p>
              <p className="mt-3 font-mono text-[11px] text-zinc-500" aria-label={`Pipeline: ${ROLE.featured.flow.join(' to ')}`}>
                {ROLE.featured.flow.map((step, i) => (
                  <span key={step}>
                    {i > 0 && <span className="px-1.5 text-teal-600 dark:text-teal-500">→</span>}
                    {step}
                  </span>
                ))}
              </p>
            </div>

            <Tags items={ROLE.stack} className="mt-5" />
          </div>
        </article>
      </Reveal>
    </Section>
  );
}
