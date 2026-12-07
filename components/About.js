import Section from './Section';

const STRONG = 'font-medium text-zinc-900 dark:text-zinc-100';

export default function About() {
  return (
    <Section id="about" index="01" label="About" title="About me">
      <div className="space-y-4 leading-relaxed text-zinc-600 dark:text-zinc-400">
        <p>
          I&apos;m an AI/ML engineer at <span className={STRONG}>Rezolve AI</span>, where I design, build and ship AI systems
          that run in production: <span className={STRONG}>LLM agents</span> that plan and call tools,{' '}
          <span className={STRONG}>real-time voice assistants</span>, retrieval and search pipelines, and the SDKs and services
          other teams build on.
        </p>
        <p>
          I studied computer science at RKMVERI (M.Sc.), focusing on machine learning, deep learning and LLMs — ranked{' '}
          <span className={STRONG}>AIR 2</span> in the IACS MPST entrance exam and qualified <span className={STRONG}>GATE 2025</span>.
        </p>
        <p>
          Outside work I build in the open: a multi-agent university assistant, a voice-to-voice AI interviewer, a fine-tuned
          tool-calling model, and a plugin kit for Claude Code.
        </p>
      </div>
    </Section>
  );
}
