import Section from './Section';

const SKILLS = [
  { group: 'ML & AI', items: ['PyTorch', 'scikit-learn', 'LangChain', 'LangGraph', 'FAISS', 'OpenCV'] },
  { group: 'Languages', items: ['Python', 'C', 'C++', 'Java'] },
  { group: 'Databases', items: ['PostgreSQL', 'MySQL', 'Oracle'] },
  { group: 'Tools', items: ['Git', 'Linux', 'Streamlit', 'Vercel'] },
];

export default function About() {
  return (
    <Section id="about" title="About">
      <div className="max-w-2xl space-y-5 text-[17px] leading-relaxed text-zinc-700 dark:text-zinc-300">
        <p>
          I&apos;m an MSc Computer Science student at{' '}
          <span className="font-medium text-zinc-900 dark:text-white">RKMVERI</span>, working on
          machine learning, deep learning and large language models. Lately that means multi-agent
          LLM workflows with LangGraph and retrieval-augmented generation over documents and
          structured data.
        </p>
        <p>
          I like building things end to end — from fine-tuning a vision model to wiring it into an
          app someone can actually use. I qualified GATE 2025 in Computer Science and placed AIR 2
          in the IACS MPST entrance exam in 2024.
        </p>
      </div>

      <dl className="mt-10 grid gap-x-8 gap-y-4 sm:grid-cols-[8rem_1fr]">
        {SKILLS.map(({ group, items }) => (
          <div key={group} className="contents">
            <dt className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{group}</dt>
            <dd className="-mt-3 text-sm text-zinc-600 sm:mt-0 dark:text-zinc-400">
              {items.join(' · ')}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
