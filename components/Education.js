import { Award, GraduationCap, Trophy } from 'lucide-react';
import Section from './Section';
import Reveal from './Reveal';

const ACHIEVEMENTS = [
  { Icon: Trophy, value: 'AIR 2', label: 'IACS MPST Entrance Exam 2024' },
  { Icon: Award, value: 'GATE 2025', label: 'Qualified · Computer Science & IT' },
  { Icon: GraduationCap, value: '8.30 / 10', label: 'B.Sc. Computer Science CGPA' },
];

const EDUCATION = [
  {
    degree: 'M.Sc. in Computer Science',
    school: 'Ramakrishna Mission Vivekananda Educational and Research Institute (RKMVERI), Howrah',
    period: '2024 – 2026',
    detail: 'Focus on machine learning, deep learning, LLMs, and generative and agentic AI.',
    coursework:
      'Advanced Algorithms, Machine Learning, Computer Vision, Deep Learning & NLP, Large Language Models, Reinforcement Learning, Approximation Algorithms, Theory of Computation, Probability, Linear Algebra, Statistics, Computational Geometry, Spectral Graph Theory, Deep Learning for Cyber Security',
  },
  {
    degree: 'B.Sc. in Computer Science',
    school: 'Ramakrishna Mission Residential College (Autonomous), Narendrapur, Kolkata',
    period: '2021 – 2024',
    detail: 'CGPA 8.30 / 10',
    coursework:
      'Data Structures & Algorithms, Graph Theory, Operating Systems, DBMS, Computer Networks, Image Processing, Software Engineering, Discrete Mathematics, Numerical Analysis',
  },
  {
    degree: 'Higher Secondary',
    school: 'Mohisda Ramnarayan High School, Paschim Medinipur, West Bengal',
    period: '2019 – 2021',
    detail: '85.6% · Qualified WBJEE',
    coursework: null,
  },
];

export default function Education() {
  return (
    <Section id="education" index="04" eyebrow="Education" title="Education & achievements">
      <ul className="grid gap-4 sm:grid-cols-3">
        {ACHIEVEMENTS.map(({ Icon, value, label }, i) => (
          <Reveal as="li" key={value} delay={i * 70}>
            <div className="flex h-full items-center gap-4 rounded-2xl border border-zinc-200 bg-white/80 p-5 backdrop-blur-sm dark:border-white/10 dark:bg-zinc-950/70">
              <Icon className="h-6 w-6 flex-shrink-0 text-teal-700 dark:text-teal-400" aria-hidden="true" />
              <div>
                <p className="text-xl font-semibold text-zinc-900 dark:text-white">{value}</p>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">{label}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </ul>

      <ol className="relative mt-14 space-y-12 border-l border-zinc-200 pl-8 dark:border-white/10">
        {EDUCATION.map((item) => (
          <Reveal as="li" key={item.degree} className="relative">
            <span
              aria-hidden="true"
              className="absolute -left-[37px] top-1.5 h-2.5 w-2.5 rounded-full bg-teal-500 ring-4 ring-white dark:ring-zinc-950"
            />
            <p className="font-mono text-xs text-zinc-500">{item.period}</p>
            <h3 className="mt-1 text-lg font-semibold text-zinc-900 dark:text-white">{item.degree}</h3>
            <p className="text-zinc-600 dark:text-zinc-400">{item.school}</p>
            <p className="mt-2 text-sm font-medium text-teal-700 dark:text-teal-400">{item.detail}</p>
            {item.coursework && (
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-500">
                <span className="font-medium text-zinc-600 dark:text-zinc-400">Coursework: </span>
                {item.coursework}
              </p>
            )}
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}
