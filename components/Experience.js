import { AudioLines, Boxes, Fingerprint, Network, Search, Server } from 'lucide-react';
import Section from './Section';
import Reveal from './Reveal';
import TiltCard from './TiltCard';
import FlowDiagram from './FlowDiagram';

// Public description of the role: areas of work and tools only — no client names,
// internal product names or figures.
const ROLE = {
  company: 'Rezolve AI',
  url: 'https://www.rezolve.com',
  title: 'AI/ML Engineer',
  period: 'Jan 2026 – present',
  summary:
    'I design, build and ship AI systems used in production: LLM agents that plan and call tools, real-time voice assistants, retrieval and search pipelines, and the SDKs and services other teams build on.',
  areas: [
    {
      Icon: Network,
      title: 'Multi-agent systems',
      text: 'LLM agents orchestrated with LangGraph — planning, tool calling and hand-offs between specialised agents.',
    },
    {
      Icon: AudioLines,
      title: 'Real-time voice AI',
      text: 'Voice agents on Pipecat and LiveKit with streaming speech-to-text, LLM reasoning and text-to-speech.',
    },
    {
      Icon: Search,
      title: 'RAG & search',
      text: 'Retrieval-augmented generation and hybrid search on Vespa, from ingestion and embeddings to ranking.',
    },
    {
      Icon: Fingerprint,
      title: 'Content watermarking',
      text: 'Invisible watermarking for audio, images, video and text, building on AudioSeal and VideoSeal.',
    },
    {
      Icon: Boxes,
      title: 'SDKs & APIs',
      text: 'Python SDKs and FastAPI services that let products and partners integrate AI capabilities.',
    },
    {
      Icon: Server,
      title: 'AI infrastructure',
      text: 'Containerised services with Docker and Redis, and the plumbing that keeps models reliable in production.',
    },
  ],
  // Described by what it does, without its internal name or a code link (private repo).
  featured: {
    title: 'Tamper-evident audit trails for AI agents',
    text: 'An SDK and platform that record what AI agents actually did. The SDK captures agent steps, LLM and tool calls through OpenTelemetry, filters content at the source and can sign spans with Ed25519. The platform hash-chains every event, batches them into Merkle trees and anchors each batch on Solana with an EVM failover, so anyone holding a proof bundle can verify an event offline.',
    highlights: ['OpenTelemetry capture, filtered at source', 'Hash chains + Merkle batching', 'Solana anchoring, EVM failover', 'Offline verifier CLI + dashboard'],
    tech: ['OpenTelemetry', 'FastAPI', 'Ed25519', 'Merkle trees', 'Solana', 'YugabyteDB'],
    flow: ['span', 'event', 'merkle', 'anchor'],
  },
  stack: ['Python', 'LangGraph', 'LangChain', 'Pipecat', 'LiveKit', 'Vespa', 'FastAPI', 'PyTorch', 'Docker', 'Redis'],
};

export default function Experience() {
  return (
    <Section
      id="experience"
      index="01"
      eyebrow="Experience"
      title="Building AI that ships"
      intro="Professional work on production AI systems, from agent orchestration to the infrastructure underneath."
    >
      <Reveal>
        <div className="rounded-3xl border border-zinc-200 bg-zinc-50/60 p-5 sm:p-8 dark:border-white/10 dark:bg-zinc-950/40">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h3 className="text-2xl font-semibold text-zinc-900 dark:text-white">{ROLE.title}</h3>
              <a
                href={ROLE.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-block text-lg font-medium text-teal-700 hover:underline underline-offset-4 dark:text-teal-400"
              >
                {ROLE.company}
              </a>
            </div>
            <span className="rounded-full border border-teal-700/30 bg-teal-50 px-3 py-1 font-mono text-xs text-teal-800 dark:border-teal-400/20 dark:bg-teal-400/10 dark:text-teal-300">
              {ROLE.period}
            </span>
          </div>
          <p className="mt-4 max-w-3xl leading-relaxed text-zinc-700 dark:text-zinc-300">{ROLE.summary}</p>

          <Reveal className="mt-8">
            <TiltCard className="p-5 sm:p-6">
              <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-stretch [&>*]:min-w-0">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-teal-700 dark:text-teal-400">Featured build</p>
                  <h4 className="mt-1.5 text-lg font-semibold text-zinc-900 dark:text-white">{ROLE.featured.title}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{ROLE.featured.text}</p>
                  <ul className="mt-4 grid gap-1.5 text-[13px] text-zinc-700 sm:grid-cols-2 dark:text-zinc-300">
                    {ROLE.featured.highlights.map((h) => (
                      <li key={h} className="flex gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-teal-500" aria-hidden="true" />
                        {h}
                      </li>
                    ))}
                  </ul>
                  <ul className="mt-4 flex flex-wrap gap-1" aria-label="Built with">
                    {ROLE.featured.tech.map((t) => (
                      <li key={t} className="rounded border border-zinc-200 px-1.5 py-0.5 font-mono text-[10.5px] text-zinc-600 dark:border-white/10 dark:text-zinc-400">
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
                <FlowDiagram steps={ROLE.featured.flow} className="min-h-[180px] rounded-xl border border-zinc-200 dark:border-white/10" />
              </div>
            </TiltCard>
          </Reveal>

          <p className="mt-8 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">What I work on</p>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ROLE.areas.map(({ Icon, title, text }, i) => (
              <Reveal as="li" key={title} delay={i * 50}>
                <TiltCard className="p-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700 ring-1 ring-teal-700/15 dark:bg-teal-400/10 dark:text-teal-300 dark:ring-teal-400/20">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <h4 className="text-sm font-semibold text-zinc-900 dark:text-white">{title}</h4>
                  </div>
                  <p className="mt-2.5 text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400">{text}</p>
                </TiltCard>
              </Reveal>
            ))}
          </ul>

          <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Tools used">
            {ROLE.stack.map((tool) => (
              <li
                key={tool}
                className="rounded-md border border-zinc-200 bg-white px-2 py-0.5 font-mono text-[11px] text-zinc-700 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300"
              >
                {tool}
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </Section>
  );
}
