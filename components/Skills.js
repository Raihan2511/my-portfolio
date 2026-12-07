import { AudioLines, BookOpen, Database, Image as ImageIcon, Network, Radio, Search, SlidersHorizontal, Wrench } from 'lucide-react';
import {
  SiAnthropic,
  SiC,
  SiCelery,
  SiCplusplus,
  SiDeepgram,
  SiDjango,
  SiDocker,
  SiElevenlabs,
  SiFastapi,
  SiHuggingface,
  SiJavascript,
  SiLangchain,
  SiMeta,
  SiOpenai,
  SiOpencv,
  SiOpenjdk,
  SiOpentelemetry,
  SiPostgresql,
  SiPython,
  SiPytorch,
  SiRedis,
  SiScikitlearn,
  SiTypescript,
  SiVespa,
} from 'react-icons/si';
import Section from './Section';
import Reveal from './Reveal';

// Grouped tech pills, each with its logo (Simple Icons) or, where a tool has none, a plain
// line icon. Logos stay monochrome so the page keeps one accent colour.
const SKILLS = [
  {
    group: 'Agentic AI & LLMs',
    items: [
      ['LangGraph', SiLangchain],
      ['LangChain', SiLangchain],
      ['Multi-agent orchestration', Network],
      ['Tool calling', Wrench],
      ['LLM fine-tuning', SlidersHorizontal],
      ['OpenAI', SiOpenai],
      ['Anthropic', SiAnthropic],
    ],
  },
  {
    group: 'Retrieval & search',
    items: [
      ['RAG', BookOpen],
      ['Vespa', SiVespa],
      ['Qdrant', Database],
      ['FAISS', SiMeta],
      ['Hybrid search · RRF', Search],
      ['PostgreSQL full-text', SiPostgresql],
    ],
  },
  {
    group: 'Voice AI',
    items: [
      ['Pipecat', AudioLines],
      ['LiveKit', Radio],
      ['Deepgram', SiDeepgram],
      ['ElevenLabs', SiElevenlabs],
    ],
  },
  {
    group: 'ML & deep learning',
    items: [
      ['PyTorch', SiPytorch],
      ['Hugging Face', SiHuggingface],
      ['scikit-learn', SiScikitlearn],
      ['OpenCV', SiOpencv],
      ['SigLIP / CLIP', ImageIcon],
      ['AudioSeal · VideoSeal', SiMeta],
    ],
  },
  {
    group: 'Backend & infra',
    items: [
      ['FastAPI', SiFastapi],
      ['Django', SiDjango],
      ['Docker', SiDocker],
      ['Redis', SiRedis],
      ['Celery', SiCelery],
      ['OpenTelemetry', SiOpentelemetry],
      ['PostgreSQL', SiPostgresql],
      ['YugabyteDB', Database],
    ],
  },
  {
    group: 'Languages',
    items: [
      ['Python', SiPython],
      ['TypeScript', SiTypescript],
      ['JavaScript', SiJavascript],
      ['C', SiC],
      ['C++', SiCplusplus],
      ['Java', SiOpenjdk],
      ['SQL', Database],
    ],
  },
];

export default function Skills() {
  return (
    <Section id="skills" index="04" label="Skills" title="Tech stack">
      <Reveal className="space-y-5">
        {SKILLS.map(({ group, items }) => (
          <div key={group}>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-500">{group}</h3>
            <ul className="mt-2 flex flex-wrap gap-2">
              {items.map(([name, Icon]) => (
                <li
                  key={name}
                  className="group inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-[13px] text-zinc-700 transition-colors hover:border-teal-600/40 hover:text-zinc-900 dark:border-white/10 dark:bg-zinc-900/60 dark:text-zinc-300 dark:hover:border-teal-400/30 dark:hover:text-zinc-100"
                >
                  <Icon className="h-3.5 w-3.5 text-zinc-500 transition-colors group-hover:text-teal-700 dark:text-zinc-400 dark:group-hover:text-teal-400" aria-hidden="true" />
                  {name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Reveal>
    </Section>
  );
}
