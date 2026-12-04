import Section from './Section';

const EDUCATION = [
  {
    degree: 'M.Sc. in Computer Science',
    school: 'Ramakrishna Mission Vivekananda Educational and Research Institute (RKMVERI), Howrah',
    period: '2024 – present',
    grade: null,
    highlights: [
      'Focus: machine learning, deep learning, generative and agentic AI',
      'Qualified GATE 2025 in Computer Science and Information Technology (conducted by IIT Roorkee)',
    ],
    coursework:
      'Advanced Algorithms, Machine Learning, Computer Vision, Deep Learning and NLP, Large Language Models, Reinforcement Learning, Approximation Algorithms, Theory of Computation, Probability, Linear Algebra, Statistics, Computational Geometry, Spectral Graph Theory, Deep Learning for Cyber Security',
  },
  {
    degree: 'B.Sc. in Computer Science',
    school: 'Ramakrishna Mission Residential College (Autonomous), Narendrapur, Kolkata',
    period: '2021 – 2024',
    grade: 'CGPA 8.30 / 10',
    highlights: [
      'AIR 2 in the MPST Entrance Exam 2024, conducted by the Indian Association for the Cultivation of Science (IACS)',
    ],
    coursework:
      'Data Structures and Algorithms, Graph Theory, Operating Systems, DBMS, Computer Networks, Image Processing, Software Engineering, Discrete Mathematics, Numerical Analysis',
  },
  {
    degree: 'Higher Secondary',
    school: 'Mohisda Ramnarayan High School, Paschim Medinipur, West Bengal',
    period: '2019 – 2021',
    grade: '85.6%',
    highlights: ['Qualified WBJEE (West Bengal Joint Entrance Examination)'],
    coursework: null,
  },
];

export default function Education() {
  return (
    <Section id="education" title="Education">
      <ol className="space-y-12">
        {EDUCATION.map((item) => (
          <li key={item.degree} className="grid gap-x-8 gap-y-1 sm:grid-cols-[8rem_1fr]">
            <p className="pt-0.5 text-sm tabular-nums text-zinc-500">{item.period}</p>
            <div>
              <h3 className="font-semibold text-zinc-900 dark:text-white">{item.degree}</h3>
              <p className="mt-0.5 text-zinc-600 dark:text-zinc-400">{item.school}</p>
              {item.grade && (
                <p className="mt-2 text-sm font-medium text-teal-700 dark:text-teal-400">{item.grade}</p>
              )}
              <ul className="mt-3 list-disc space-y-1 pl-5 text-[15px] text-zinc-700 marker:text-zinc-400 dark:text-zinc-300">
                {item.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
              {item.coursework && (
                <p className="mt-3 text-sm leading-relaxed text-zinc-500">
                  <span className="font-medium text-zinc-600 dark:text-zinc-400">Coursework: </span>
                  {item.coursework}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
