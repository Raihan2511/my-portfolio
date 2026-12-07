import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { FaGithub } from 'react-icons/fa6';
import Section from './Section';
import Reveal from './Reveal';
import TiltCard from './TiltCard';
import FlowDiagram from './FlowDiagram';
import { SITE } from '../lib/site';

// Open-source projects in a bento grid: the first one is wide (screenshot beside the text),
// the rest are compact cards, and the smaller projects share the last cell.
// Work done at Rezolve AI lives in Experience, not here.
const PROJECTS = [
  {
    title: 'UniAssist AI',
    kind: 'Multi-agent',
    description:
      'Multi-agent university assistant: a LangGraph router dispatches to five specialised agents that read, write, sync and import UniTime timetable data, with a FAISS-backed RAG chatbot, inbox automation and a React dashboard.',
    image: '/images/unitime.png',
    tech: ['LangGraph', 'LangChain', 'FastAPI', 'FAISS', 'React'],
    github: 'https://github.com/Raihan2511/UniAssist_Ai',
  },
  {
    title: 'CodeVoice',
    kind: 'Voice AI',
    description:
      'Real-time, voice-to-voice AI technical interviewer. A Pipecat pipeline streams speech-to-text → LLM → text-to-speech over LiveKit WebRTC, with a Django and Celery control plane.',
    flow: ['voice', 'STT', 'LLM', 'TTS'],
    tech: ['Pipecat', 'LiveKit', 'Deepgram', 'Django'],
    github: 'https://github.com/Raihan2511/codevoice',
  },
  {
    title: 'Agentic SpeedRAG',
    kind: 'Retrieval',
    description:
      'Retrieve first, reason later: a semantic router fans queries out to vector (Qdrant + SigLIP) and keyword (PostgreSQL) search, fuses them with reciprocal rank fusion, then an LLM answers.',
    flow: ['router', 'hybrid', 'RRF', 'LLM'],
    tech: ['Qdrant', 'SigLIP', 'PostgreSQL', 'ONNX'],
    github: 'https://github.com/Raihan2511/AgenticSpeedRAG',
  },
  {
    title: 'ToolForge-LLM',
    kind: 'Fine-tuning',
    description:
      'Fine-tuning an open LLM for function calling on a blend of xLAM and UltraChat data, so the model calls tools reliably without losing natural conversation.',
    flow: ['data mix', 'tune', 'model', 'tools'],
    tech: ['PyTorch', 'Hugging Face', 'Tool calling'],
    github: 'https://github.com/Raihan2511/ToolForge-LLM',
  },
];

const MORE = [
  { title: 'ChatRAG', text: 'Full-stack RAG for PDF Q&A with persistent chats.', href: 'https://github.com/Raihan2511/ChatRAG', live: 'https://chatrag-9hi5etpa4vsfmtdcrpc64i.streamlit.app/' },
  { title: 'ShopLens', text: 'Fashion search from a photo: YOLOS detection + Fashion-CLIP.', href: 'https://github.com/Raihan2511/ShopLens-AI-Shopping-Assistant' },
  { title: 'Medical watermarking', text: 'DWT, histogram shifting and Arnold’s Cat Map for scans.', href: 'https://github.com/Raihan2511/steganography' },
];

function LinkOut({ href, children, className = '' }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-1 text-sm font-medium text-teal-700 underline-offset-4 hover:underline dark:text-teal-400 ${className}`}
    >
      {children}
    </a>
  );
}

function Tags({ items }) {
  return (
    <ul className="flex flex-wrap gap-1">
      {items.map((t) => (
        <li key={t} className="rounded border border-zinc-200 px-1.5 py-0.5 font-mono text-[10.5px] text-zinc-600 dark:border-white/10 dark:text-zinc-400">
          {t}
        </li>
      ))}
    </ul>
  );
}

function Visual({ project, wide }) {
  if (project.image) {
    return (
      <div className={`relative overflow-hidden border-zinc-200 dark:border-white/10 ${wide ? 'h-44 border-b sm:h-auto sm:min-h-[15rem] sm:border-b-0 sm:border-r' : 'h-32 border-b'}`}>
        <Image
          src={project.image}
          alt={`Screenshot of ${project.title}`}
          fill
          sizes={wide ? '(min-width: 1024px) 30vw, 100vw' : '(min-width: 1024px) 25vw, 100vw'}
          className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-zinc-950/30 to-transparent" />
      </div>
    );
  }
  return <FlowDiagram compact steps={project.flow} className="h-32 border-b border-zinc-200 dark:border-white/10" />;
}

function ProjectCard({ project, index, wide = false }) {
  return (
    <TiltCard>
      <div className={`h-full overflow-hidden rounded-2xl ${wide ? 'grid sm:grid-cols-[1.1fr_1fr]' : 'flex flex-col'}`}>
        <span
          aria-hidden="true"
          className="absolute inset-x-6 top-0 z-10 h-px bg-gradient-to-r from-transparent via-teal-500 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
        <Visual project={project} wide={wide} />
        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-teal-50 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-teal-800 dark:bg-teal-400/10 dark:text-teal-300">
              {project.kind}
            </span>
            <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-600">0{index + 1}</span>
          </div>
          <h3 className="mt-2.5 font-semibold text-zinc-900 dark:text-white">{project.title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{project.description}</p>
          <div className="mt-auto pt-4">
            <Tags items={project.tech} />
            <LinkOut href={project.github} className="group/link mt-3.5">
              <FaGithub className="h-3.5 w-3.5" aria-hidden="true" />
              Code
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" aria-hidden="true" />
            </LinkOut>
          </div>
        </div>
      </div>
    </TiltCard>
  );
}

function MoreCard() {
  return (
    <TiltCard className="p-5">
      <div className="flex h-full flex-col">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">More projects</p>
        <ul className="mt-3 flex-1 divide-y divide-zinc-200 dark:divide-white/10">
          {MORE.map((p) => (
            <li key={p.title} className="py-3 first:pt-0">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm font-medium text-zinc-900 dark:text-white">{p.title}</span>
                <span className="flex flex-shrink-0 gap-3">
                  <LinkOut href={p.href} className="text-xs">Code</LinkOut>
                  {p.live && <LinkOut href={p.live} className="text-xs">Demo</LinkOut>}
                </span>
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">{p.text}</p>
            </li>
          ))}
        </ul>
        <LinkOut href={SITE.github} className="mt-2">
          <FaGithub className="h-3.5 w-3.5" aria-hidden="true" />
          All repositories
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </LinkOut>
      </div>
    </TiltCard>
  );
}

export default function Projects() {
  const [first, ...rest] = PROJECTS;
  return (
    <Section
      id="projects"
      index="02"
      eyebrow="Projects"
      title="Selected work"
      intro="Open-source systems I've designed and built end to end — agents, voice, retrieval and model training."
    >
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Reveal as="li" className="md:col-span-2">
          <ProjectCard project={first} index={0} wide />
        </Reveal>
        {rest.map((project, i) => (
          <Reveal as="li" key={project.title} delay={((i + 1) % 3) * 70}>
            <ProjectCard project={project} index={i + 1} />
          </Reveal>
        ))}
        <Reveal as="li" delay={140}>
          <MoreCard />
        </Reveal>
      </ul>
    </Section>
  );
}
