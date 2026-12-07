import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { FaGithub } from 'react-icons/fa6';
import Section from './Section';
import Reveal from './Reveal';
import TiltCard from './TiltCard';
import Tags from './Tags';
import { HybridMerge, RecallDumbbell, TerminalSession, ToolCallCard, VoiceWave } from './ProjectVisuals';
import { SITE } from '../lib/site';

// Open-source projects as compact cards in a two-column grid: the first is wide (visual beside
// the text), the rest pair up, and the smaller projects share the last cell. Each card has its
// own small header visual (ProjectVisuals.js) or a screenshot.
// Work done at Rezolve AI lives in Experience, not here.
const PROJECTS = [
  {
    // A fork of the AIOS LSFS research code; Raihan's work is on the my-new-branch branch.
    title: 'AIOS-LSFS, extended',
    kind: 'LLM file system',
    description:
      'Extended the open-source LLM-based semantic file system from the AIOS project (ICLR 2025 paper). Natural-language commands can now lock a file for a set time, roll back to a point in time, restrict permissions, move files and run Python — all on a local Qwen2.5-7B through Ollama.',
    visual: TerminalSession,
    tech: ['AIOS', 'Ollama', 'Qwen2.5-7B', 'Redis'],
    github: 'https://github.com/Raihan2511/AIOS-LSFS_local/tree/my-new-branch',
  },
  {
    title: 'UniAssist AI',
    kind: 'Multi-agent',
    description:
      'University assistant: a LangGraph router dispatches to five specialised agents that manage UniTime timetable data, plus a FAISS RAG chatbot and inbox automation.',
    image: '/images/unitime.png',
    tech: ['LangGraph', 'FastAPI', 'FAISS', 'React'],
    github: 'https://github.com/Raihan2511/UniAssist_Ai',
  },
  {
    title: 'CodeVoice',
    kind: 'Voice AI',
    description:
      'Real-time voice-to-voice AI interviewer: a Pipecat pipeline streams speech-to-text → LLM → text-to-speech over LiveKit WebRTC.',
    visual: VoiceWave,
    tech: ['Pipecat', 'LiveKit', 'Deepgram', 'Django'],
    github: 'https://github.com/Raihan2511/codevoice',
  },
  {
    title: 'Agentic SpeedRAG',
    kind: 'Retrieval',
    description:
      'Retrieve first, reason later: vector (Qdrant + SigLIP) and keyword (PostgreSQL) search run in parallel, fused with RRF before an LLM answers.',
    visual: HybridMerge,
    tech: ['Qdrant', 'SigLIP', 'PostgreSQL', 'ONNX'],
    github: 'https://github.com/Raihan2511/AgenticSpeedRAG',
  },
  {
    title: 'ToolForge-LLM',
    kind: 'Fine-tuning',
    description:
      'LoRA fine-tune of Qwen2.5-7B-Instruct with Unsloth on xLAM + UltraChat data, so it emits clean JSON tool calls and still chats naturally. Served with vLLM.',
    visual: ToolCallCard,
    tech: ['Qwen2.5-7B', 'LoRA', 'Unsloth', 'vLLM'],
    github: 'https://github.com/Raihan2511/ToolForge-LLM',
  },
  {
    title: 'MedXpert',
    kind: 'Multimodal',
    description:
      'Radiology assistant: CLIP fine-tuned on MIMIC-CXR retrieves similar cases, BLIP captions the X-ray and Gemini writes a structured diagnostic summary.',
    visual: RecallDumbbell,
    tech: ['CLIP', 'BLIP', 'MIMIC-CXR', 'Gemini'],
    github: 'https://github.com/Raihan2511/MedXpert',
  },
];

const MORE = [
  { title: 'claude-kit', text: 'Claude Code plugin: 13 agents, 9 commands and safety gates.', href: 'https://github.com/Raihan2511/claude-kit' },
  { title: 'ChatRAG', text: 'Full-stack RAG for PDF Q&A with persistent chats.', href: 'https://github.com/Raihan2511/ChatRAG', live: 'https://chatrag-9hi5etpa4vsfmtdcrpc64i.streamlit.app/' },
  { title: 'ShopLens', text: 'Fashion search from a photo: YOLOS + Fashion-CLIP.', href: 'https://github.com/Raihan2511/ShopLens-AI-Shopping-Assistant' },
  { title: 'Medical watermarking', text: 'DWT, histogram shifting and Arnold’s Cat Map.', href: 'https://github.com/Raihan2511/steganography' },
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

function Visual({ project }) {
  if (project.image) {
    return (
      <div className="relative h-28 overflow-hidden border-b border-zinc-200 dark:border-white/10">
        <Image
          src={project.image}
          alt={`Screenshot of ${project.title}`}
          fill
          sizes="(min-width: 1024px) 400px, 100vw"
          className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-zinc-950/30 to-transparent" />
      </div>
    );
  }
  const Custom = project.visual;
  return <Custom />;
}

function ProjectCard({ project, index, wide = false }) {
  return (
    <TiltCard>
      <div className={`h-full overflow-hidden rounded-2xl ${wide ? 'grid sm:grid-cols-[1.05fr_1fr]' : 'flex flex-col'}`}>
        <span
          aria-hidden="true"
          className="absolute inset-x-6 top-0 z-10 h-px bg-gradient-to-r from-transparent via-teal-500 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
        <Visual project={project} />
        <div className="flex flex-1 flex-col p-4">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-teal-50 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-teal-800 dark:bg-teal-400/10 dark:text-teal-300">
              {project.kind}
            </span>
            <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-600">0{index + 1}</span>
          </div>
          <h3 className="mt-2 text-[15px] font-semibold text-zinc-900 dark:text-zinc-100">{project.title}</h3>
          <p className="mt-1 text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400">{project.description}</p>
          <div className="mt-auto flex flex-wrap items-end justify-between gap-x-4 gap-y-3 pt-3">
            <Tags items={project.tech} />
            <LinkOut href={project.github} className="group/link">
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
    <TiltCard className="p-4">
      <div className="flex h-full flex-col">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">More projects</p>
        <ul className="mt-2.5 flex-1 divide-y divide-zinc-200 dark:divide-white/10">
          {MORE.map((p) => (
            <li key={p.title} className="py-2.5 first:pt-0">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{p.title}</span>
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
    <Section id="projects" index="03" label="Projects" title="Things I've built">
      <ul className="grid gap-4 sm:grid-cols-2">
        <Reveal as="li" className="sm:col-span-2">
          <ProjectCard project={first} index={0} wide />
        </Reveal>
        {rest.map((project, i) => (
          <Reveal as="li" key={project.title} delay={(i % 2) * 70}>
            <ProjectCard project={project} index={i + 1} />
          </Reveal>
        ))}
        <Reveal as="li" delay={70}>
          <MoreCard />
        </Reveal>
      </ul>
    </Section>
  );
}
