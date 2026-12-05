import { AudioLines, Brain, Code2, Database, Network, Server } from 'lucide-react';
import Section from './Section';
import Reveal from './Reveal';

const SKILLS = [
  { Icon: Network, group: 'Agentic AI & LLMs', items: ['LangGraph', 'LangChain', 'Multi-agent orchestration', 'Tool / function calling', 'LLM fine-tuning', 'OpenAI & Anthropic APIs'] },
  { Icon: Database, group: 'Retrieval & search', items: ['RAG', 'Vespa', 'Qdrant', 'FAISS', 'Hybrid search & RRF', 'PostgreSQL full-text'] },
  { Icon: AudioLines, group: 'Voice AI', items: ['Pipecat', 'LiveKit', 'Deepgram', 'ElevenLabs', 'Streaming STT → LLM → TTS'] },
  { Icon: Brain, group: 'ML & deep learning', items: ['PyTorch', 'Hugging Face', 'scikit-learn', 'OpenCV', 'SigLIP / CLIP', 'AudioSeal & VideoSeal'] },
  { Icon: Server, group: 'Backend & infrastructure', items: ['FastAPI', 'Django', 'Docker', 'Redis', 'Celery', 'OpenTelemetry', 'PostgreSQL'] },
  { Icon: Code2, group: 'Languages', items: ['Python', 'TypeScript', 'JavaScript', 'C', 'C++', 'Java', 'SQL'] },
];

export default function Skills() {
  return (
    <Section id="skills" index="03" eyebrow="Skills" title="What I work with">
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SKILLS.map(({ Icon, group, items }, i) => (
          <Reveal as="li" key={group} delay={(i % 3) * 70}>
            <div className="h-full rounded-2xl border border-zinc-200 bg-white/80 p-6 backdrop-blur-sm dark:border-white/10 dark:bg-zinc-950/70">
              <h3 className="flex items-center gap-2.5 font-semibold text-zinc-900 dark:text-white">
                <Icon className="h-5 w-5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                {group}
              </h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {items.map((item) => (
                  <li key={item} className="rounded-md bg-zinc-100 px-2.5 py-1 text-sm text-zinc-700 dark:bg-white/5 dark:text-zinc-300">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </ul>
    </Section>
  );
}
