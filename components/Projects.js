import Image from 'next/image';
import { ArrowUpRight, FolderCode } from 'lucide-react';
import Section from './Section';

// To show a screenshot, put it in public/images/ and set `image` on the project.
const PROJECTS = [
  {
    title: 'University AI Assistant: multi-agent timetable management',
    description:
      'A multi-agent LangGraph workflow that extracts and manages UniTime schedules. An XML-to-natural-language pipeline turns complex schedule data into LLM-ready input, and a FAISS-backed multimodal RAG pipeline powers semantic search over course schedules.',
    image: '/images/unitime.png',
    tech: ['LangGraph', 'ReAct', 'FAISS', 'Krutrim AI', 'UniTime'],
    github: 'https://github.com/Raihan2511/UniAssist_Ai/tree/main',
  },
  {
    title: 'ChatGPT-style assistant with DeepSeek R1 and RAG over PDFs',
    description:
      'A chat assistant built on DeepSeek R1 with retrieval-augmented generation for document Q&A. Users upload PDFs that are indexed with FAISS for vector search, and chat history persists in PostgreSQL.',
    image: '/images/chatgpt.png',
    tech: ['Streamlit', 'DeepSeek R1', 'FAISS', 'LangChain', 'PostgreSQL'],
    github: 'https://github.com/Raihan2511/ChatRAG',
    live: 'https://chatrag-9hi5etpa4vsfmtdcrpc64i.streamlit.app/',
  },
  {
    title: 'ShopLens: AI-powered shopping assistant',
    description:
      'A fine-tuned YOLOS model detects clothing in an uploaded photo, Fashion-CLIP recognises each item, and a chat-style Streamlit interface returns matching products.',
    image: '/images/shoplens.png',
    tech: ['PyTorch', 'YOLOS', 'Fashion-CLIP', 'OpenCV', 'Gemini', 'Streamlit'],
    github: 'https://github.com/Raihan2511/ShopLens-AI-Shopping-Assistant/tree/feature/test01',
  },
  {
    title: 'Predicting smartphone price categories',
    description:
      'Machine learning models that classify smartphones into price segments, covering data preprocessing, feature engineering and model evaluation.',
    image: null,
    tech: ['scikit-learn', 'Pandas', 'NumPy', 'Matplotlib', 'Seaborn'],
    github: 'https://github.com/SayanDasDev/smartphone_price_prediction/tree/main',
  },
  {
    title: 'Wavelet-based authentication of medical images',
    description:
      'A digital watermarking system that authenticates medical images and securely embeds patient data, using the Discrete Wavelet Transform, histogram shifting and Arnold’s Cat Map for robust encoding and extraction.',
    image: '/images/watermarking.png',
    tech: ['OpenCV', 'NumPy'],
    github: 'https://github.com/Raihan2511/steganography',
  },
];

function ProjectLink({ href, children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-sm font-medium text-teal-700 hover:text-teal-900 hover:underline underline-offset-4 dark:text-teal-400 dark:hover:text-teal-300"
    >
      {children}
      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
    </a>
  );
}

export default function Projects() {
  return (
    <Section id="projects" title="Projects">
      <ul className="space-y-14">
        {PROJECTS.map((project) => (
          <li key={project.title} className="grid gap-5 sm:grid-cols-[12rem_1fr] sm:gap-8">
            <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900">
              {project.image ? (
                <Image
                  src={project.image}
                  alt={`Screenshot of ${project.title}`}
                  fill
                  sizes="(min-width: 640px) 192px, 100vw"
                  className="object-cover object-top"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <FolderCode className="h-10 w-10 text-zinc-400 dark:text-zinc-600" aria-hidden="true" />
                </div>
              )}
            </div>

            <div>
              <h3 className="font-semibold leading-snug text-zinc-900 dark:text-white">{project.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                {project.description}
              </p>
              <p className="mt-3 text-xs text-zinc-500">{project.tech.join(' · ')}</p>
              <div className="mt-3 flex gap-5">
                <ProjectLink href={project.github}>Code</ProjectLink>
                {project.live && <ProjectLink href={project.live}>Live demo</ProjectLink>}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
