import { AudioLines, Boxes, Fingerprint, Network, Search, Server } from 'lucide-react';
import Section from './Section';
import Reveal from './Reveal';
import TiltCard from './TiltCard';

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
        <div className="rounded-3xl border border-zinc-200 bg-zinc-50/70 p-6 sm:p-10 dark:border-white/10 dark:bg-white/[0.02]">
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
          <p className="mt-5 max-w-3xl leading-relaxed text-zinc-700 dark:text-zinc-300">{ROLE.summary}</p>

          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ROLE.areas.map(({ Icon, title, text }, i) => (
              <Reveal as="li" key={title} delay={i * 60}>
                <TiltCard className="p-5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700 ring-1 ring-teal-700/15 dark:bg-teal-400/10 dark:text-teal-300 dark:ring-teal-400/20">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h4 className="mt-4 font-semibold text-zinc-900 dark:text-white">{title}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{text}</p>
                </TiltCard>
              </Reveal>
            ))}
          </ul>

          <ul className="mt-8 flex flex-wrap gap-2" aria-label="Tools used">
            {ROLE.stack.map((tool) => (
              <li
                key={tool}
                className="rounded-md border border-zinc-200 bg-white px-2.5 py-1 font-mono text-xs text-zinc-700 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300"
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
