import Image from 'next/image';
import { ArrowUpRight, Lock } from 'lucide-react';
import Section from './Section';
import Reveal from './Reveal';
import TiltCard from './TiltCard';

// The headline project gets its own wide card with a diagram of how it works.
const FEATURED = {
  title: 'Agent Proof Fabric',
  tagline: 'Tamper-evident, blockchain-anchored audit trails for AI agents',
  description:
    'An SDK and platform that record what AI agents actually did. The SDK captures agent steps, LLM and tool calls through OpenTelemetry, filters content at the source, buffers spans on disk and can sign them with Ed25519. The platform hash-chains every event, batches them into Merkle trees and anchors each batch on Solana, failing over to an EVM chain — so anyone holding a proof bundle can verify an event offline.',
  highlights: ['OpenTelemetry capture with source-side filtering', 'Hash chains + Merkle batching', 'Solana anchoring with EVM failover', 'Offline verifier CLI and operator dashboard'],
  tech: ['Python', 'OpenTelemetry', 'FastAPI', 'Ed25519', 'Merkle trees', 'Solana', 'YugabyteDB'],
  flow: ['span', 'event', 'merkle', 'anchor'],
};

const PROJECTS = [
  {
    title: 'UniAssist AI',
    description:
      'Multi-agent university assistant: a LangGraph router dispatches to five specialised agents that read, write, sync and import UniTime timetable data, with a FAISS-backed RAG chatbot, inbox automation and a React dashboard.',
    image: '/images/unitime.png',
    tech: ['LangGraph', 'LangChain', 'FastAPI', 'FAISS', 'React'],
    github: 'https://github.com/Raihan2511/UniAssist_Ai',
  },
  {
    title: 'CodeVoice',
    description:
      'Real-time, voice-to-voice AI technical interviewer. A Pipecat pipeline streams speech-to-text → LLM → text-to-speech over LiveKit WebRTC, with a Django control plane, Celery and PostgreSQL.',
    image: null,
    flow: ['voice', 'STT', 'LLM', 'TTS'],
    tech: ['Pipecat', 'LiveKit', 'Deepgram', 'Django', 'Celery'],
    github: 'https://github.com/Raihan2511/codevoice',
  },
  {
    title: 'Agentic SpeedRAG',
    description:
      'A "retrieve first, reason later" visual search system: a semantic router sends queries to parallel vector (Qdrant + SigLIP) and keyword (PostgreSQL full-text) engines, fuses results with reciprocal rank fusion, then has an LLM answer.',
    image: null,
    flow: ['router', 'vector + keyword', 'RRF', 'LLM'],
    tech: ['Qdrant', 'SigLIP', 'PostgreSQL', 'ONNX Runtime', 'Docker'],
    github: 'https://github.com/Raihan2511/AgenticSpeedRAG',
  },
  {
    title: 'ToolForge-LLM',
    description:
      'Fine-tuning an open LLM for function calling on a blend of xLAM function-calling and UltraChat data, tuned so the model calls tools reliably without losing natural conversation.',
    image: null,
    flow: ['data mix', 'fine-tune', 'model', 'tool calls'],
    tech: ['PyTorch', 'Hugging Face', 'Fine-tuning', 'Tool calling'],
    github: 'https://github.com/Raihan2511/ToolForge-LLM',
  },
];

const MORE = [
  { title: 'ChatRAG', text: 'Full-stack RAG for PDF Q&A with persistent chats and PostgreSQL storage.', href: 'https://github.com/Raihan2511/ChatRAG', live: 'https://chatrag-9hi5etpa4vsfmtdcrpc64i.streamlit.app/' },
  { title: 'ShopLens', text: 'Fashion search from a photo: fine-tuned YOLOS detection + Fashion-CLIP matching.', href: 'https://github.com/Raihan2511/ShopLens-AI-Shopping-Assistant' },
  { title: 'Medical image watermarking', text: 'DWT, histogram shifting and Arnold’s Cat Map to authenticate scans and embed patient data.', href: 'https://github.com/Raihan2511/steganography' },
];

function ExternalLink({ href, children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-sm font-medium text-teal-700 hover:underline underline-offset-4 dark:text-teal-400"
    >
      {children}
      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
    </a>
  );
}

function Tags({ items }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((t) => (
        <li key={t} className="rounded border border-zinc-200 px-2 py-0.5 font-mono text-[11px] text-zinc-600 dark:border-white/10 dark:text-zinc-400">
          {t}
        </li>
      ))}
    </ul>
  );
}

// A project's data flow drawn as a small pipeline, with a pulse moving along each link.
function FlowDiagram({ steps, className = '' }) {
  return (
    <div className={`bg-grid flex min-w-0 items-center justify-center bg-zinc-50 p-4 sm:p-6 dark:bg-zinc-900/60 ${className}`}>
      <ol className="flex w-full max-w-md items-center justify-between" aria-label={`Pipeline: ${steps.join(' to ')}`}>
        {steps.map((step, i) => (
          <li key={step} className="flex flex-1 items-center last:flex-none">
            <span className="flex h-14 min-w-[2.75rem] flex-col items-center justify-center rounded-lg border border-teal-700/30 bg-white px-1.5 text-center font-mono text-[9px] sm:min-w-[3.5rem] sm:px-2 sm:text-[10px] uppercase leading-tight tracking-wide text-teal-800 shadow-sm dark:border-teal-400/30 dark:bg-zinc-950 dark:text-teal-300">
              <span className="text-[9px] text-zinc-400">0{i + 1}</span>
              {step}
            </span>
            {i < steps.length - 1 && (
              <span aria-hidden="true" className="relative mx-1 h-px min-w-[8px] flex-1 bg-teal-700/30 dark:bg-teal-400/30">
                <span
                  className="absolute -top-[3px] left-0 h-[7px] w-[7px] animate-flow rounded-full bg-teal-500 motion-reduce:hidden"
                  style={{ animationDelay: `${i * 0.5}s` }}
                />
              </span>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

function ProjectVisual({ project }) {
  if (project.image) {
    return (
      <div className="relative aspect-[16/9] overflow-hidden rounded-t-2xl border-b border-zinc-200 dark:border-white/10">
        <Image
          src={project.image}
          alt={`Screenshot of ${project.title}`}
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>
    );
  }
  return <FlowDiagram steps={project.flow} className="aspect-[16/9] rounded-t-2xl border-b border-zinc-200 dark:border-white/10" />;
}

export default function Projects() {
  return (
    <Section
      id="projects"
      index="02"
      eyebrow="Projects"
      title="Selected work"
      intro="Systems I've designed and built end to end — agents, voice, retrieval and model training."
    >
      <Reveal>
        <TiltCard className="p-6 sm:p-8">
          <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:items-center [&>*]:min-w-0">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-teal-700 dark:text-teal-400">Featured</p>
              <h3 className="mt-2 text-2xl font-semibold text-zinc-900 dark:text-white">{FEATURED.title}</h3>
              <p className="mt-1 font-medium text-zinc-700 dark:text-zinc-300">{FEATURED.tagline}</p>
              <p className="mt-4 leading-relaxed text-zinc-600 dark:text-zinc-400">{FEATURED.description}</p>
              <ul className="mt-5 grid gap-2 text-sm text-zinc-700 sm:grid-cols-2 dark:text-zinc-300">
                {FEATURED.highlights.map((h) => (
                  <li key={h} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-teal-500" aria-hidden="true" />
                    {h}
                  </li>
                ))}
              </ul>
              <div className="mt-6">
                <Tags items={FEATURED.tech} />
              </div>
              <p className="mt-5 inline-flex items-center gap-1.5 text-sm text-zinc-500">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                Private repository
              </p>
            </div>
            <FlowDiagram steps={FEATURED.flow} className="h-full min-h-[220px] rounded-xl border border-zinc-200 dark:border-white/10" />
          </div>
        </TiltCard>
      </Reveal>

      <ul className="mt-6 grid gap-6 md:grid-cols-2">
        {PROJECTS.map((project, i) => (
          <Reveal as="li" key={project.title} delay={(i % 2) * 80}>
            <TiltCard>
              <ProjectVisual project={project} />
              <div className="p-6">
                <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">{project.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400">{project.description}</p>
                <div className="mt-4">
                  <Tags items={project.tech} />
                </div>
                <div className="mt-5">
                  <ExternalLink href={project.github}>Code</ExternalLink>
                </div>
              </div>
            </TiltCard>
          </Reveal>
        ))}
      </ul>

      <Reveal className="mt-14">
        <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">More projects</h3>
        <ul className="mt-4 divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-white/10 dark:border-white/10">
          {MORE.map((p) => (
            <li key={p.title} className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:gap-6">
              <span className="font-medium text-zinc-900 sm:w-64 dark:text-white">{p.title}</span>
              <span className="flex-1 text-sm text-zinc-600 dark:text-zinc-400">{p.text}</span>
              <span className="flex gap-4">
                <ExternalLink href={p.href}>Code</ExternalLink>
                {p.live && <ExternalLink href={p.live}>Demo</ExternalLink>}
              </span>
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}
