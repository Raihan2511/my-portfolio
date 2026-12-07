import Section from './Section';
import Reveal from './Reveal';

const ACHIEVEMENTS = [
  { value: 'AIR 2', label: 'IACS MPST entrance 2024' },
  { value: 'GATE 2025', label: 'Qualified · CS & IT' },
];

const EDUCATION = [
  {
    degree: 'M.Sc. in Computer Science',
    school: 'Ramakrishna Mission Vivekananda Educational and Research Institute (RKMVERI), Howrah',
    period: '2024 — 2026',
    detail: 'Focus on machine learning, deep learning, LLMs, and generative and agentic AI.',
    coursework:
      'Advanced Algorithms, Machine Learning, Computer Vision, Deep Learning & NLP, Large Language Models, Reinforcement Learning, Approximation Algorithms, Theory of Computation, Probability, Linear Algebra, Statistics, Computational Geometry, Spectral Graph Theory, Deep Learning for Cyber Security',
  },
  {
    degree: 'B.Sc. in Computer Science',
    school: 'Ramakrishna Mission Residential College (Autonomous), Narendrapur, Kolkata',
    period: '2021 — 2024',
    detail: null,
    coursework:
      'Data Structures & Algorithms, Graph Theory, Operating Systems, DBMS, Computer Networks, Image Processing, Software Engineering, Discrete Mathematics, Numerical Analysis',
  },
  {
    degree: 'Higher Secondary',
    school: 'Mohisda Ramnarayan High School, Paschim Medinipur, West Bengal',
    period: '2019 — 2021',
    detail: 'Qualified WBJEE',
    coursework: null,
  },
];

export default function Education() {
  return (
    <Section id="education" index="05" label="Education" title="Education">
      <Reveal>
        <dl className="grid grid-cols-2 divide-x divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-white/10 dark:border-white/10">
          {ACHIEVEMENTS.map(({ value, label }) => (
            <div key={value} className="px-3 py-3 sm:px-4">
              <dt className="sr-only">{label}</dt>
              <dd className="text-base font-semibold tracking-tight text-zinc-900 sm:text-lg dark:text-zinc-100">{value}</dd>
              <dd className="mt-0.5 text-xs text-zinc-500">{label}</dd>
            </div>
          ))}
        </dl>
      </Reveal>

      <ol className="mt-10 space-y-8">
        {EDUCATION.map((item) => (
          <Reveal as="li" key={item.degree}>
            <article className="grid gap-2 sm:grid-cols-8 sm:gap-8">
              <p className="mt-1 font-mono text-xs uppercase tracking-wide text-zinc-500 sm:col-span-2">{item.period}</p>
              <div className="sm:col-span-6">
                <h3 className="font-medium leading-snug text-zinc-900 dark:text-zinc-100">{item.degree}</h3>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{item.school}</p>
                {item.detail && <p className="mt-2 text-sm text-teal-700 dark:text-teal-400">{item.detail}</p>}
                {item.coursework && (
                  <p className="mt-2 text-xs leading-relaxed text-zinc-500">
                    <span className="font-medium text-zinc-600 dark:text-zinc-400">Coursework: </span>
                    {item.coursework}
                  </p>
                )}
              </div>
            </article>
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}
