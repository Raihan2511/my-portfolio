// Small header visuals for the project cards, one per project so the grid doesn't repeat
// itself. Pure CSS/SVG in the zinc + teal palette; every animation stops for reduced motion.

const FRAME = 'bg-grid relative flex h-32 items-center justify-center overflow-hidden border-b border-zinc-200 bg-zinc-50 dark:border-white/10 dark:bg-zinc-900/60';

// Fixed bar heights (no Math.random, so server and client render the same thing)
const BARS = [30, 52, 74, 46, 88, 62, 38, 70, 94, 58, 34, 66, 84, 50, 28, 60, 80, 44, 72, 54, 36, 64, 90, 48, 32, 56, 76, 40];

// CodeVoice: a live voice waveform over the pipeline it runs through
export function VoiceWave() {
  return (
    <div className={`${FRAME} flex-col gap-3`}>
      <div className="flex h-12 items-center gap-[3px]" aria-hidden="true">
        {BARS.map((h, i) => (
          <span
            key={i}
            className="w-[3px] origin-center animate-wave rounded-full bg-gradient-to-t from-teal-600 to-teal-400 motion-reduce:animate-none dark:from-teal-500 dark:to-teal-300"
            style={{ height: `${h}%`, animationDelay: `${(i % 7) * -0.17 - (i % 3) * 0.11}s` }}
          />
        ))}
      </div>
      <p className="rounded-full border border-teal-700/25 bg-white px-2.5 py-0.5 font-mono text-[10px] text-teal-800 dark:border-teal-400/25 dark:bg-zinc-950 dark:text-teal-300">
        WebRTC · STT → LLM → TTS
      </p>
    </div>
  );
}

// Agentic SpeedRAG: router fans out to two engines in parallel, RRF merges, the LLM answers
const BOX = 'fill-white stroke-teal-700/40 dark:fill-zinc-950 dark:stroke-teal-400/40';
const LABEL = 'fill-teal-800 font-mono text-[8.5px] uppercase tracking-wide dark:fill-teal-300';
const SUB = 'fill-zinc-400 font-mono text-[7px] dark:fill-zinc-500';
const WIRE = 'fill-none stroke-teal-600/50 [stroke-dasharray:3_4] animate-dash motion-reduce:animate-none dark:stroke-teal-400/50';

export function HybridMerge() {
  return (
    <div className={FRAME}>
      <svg viewBox="0 0 320 112" className="h-full w-full max-w-[340px] px-3" role="img" aria-label="Router sends the query to vector and keyword search in parallel; RRF fuses the results; an LLM answers">
        <path className={WIRE} d="M62 56 C 78 56, 78 28, 94 28" />
        <path className={WIRE} d="M62 56 C 78 56, 78 84, 94 84" />
        <path className={WIRE} d="M186 28 C 202 28, 202 56, 214 56" />
        <path className={WIRE} d="M186 84 C 202 84, 202 56, 214 56" />
        <path className={WIRE} d="M254 56 L 270 56" />

        <rect className={BOX} x="8" y="42" width="54" height="28" rx="6" />
        <text className={LABEL} x="35" y="59" textAnchor="middle">router</text>

        <rect className={BOX} x="94" y="12" width="92" height="32" rx="6" />
        <text className={LABEL} x="140" y="26" textAnchor="middle">vector</text>
        <text className={SUB} x="140" y="37" textAnchor="middle">Qdrant + SigLIP</text>

        <rect className={BOX} x="94" y="68" width="92" height="32" rx="6" />
        <text className={LABEL} x="140" y="82" textAnchor="middle">keyword</text>
        <text className={SUB} x="140" y="93" textAnchor="middle">Postgres FTS</text>

        <rect className="fill-teal-50 stroke-teal-600/60 dark:fill-teal-400/10 dark:stroke-teal-400/60" x="214" y="42" width="40" height="28" rx="6" />
        <text className={LABEL} x="234" y="59" textAnchor="middle">RRF</text>

        <rect className={BOX} x="270" y="42" width="42" height="28" rx="6" />
        <text className={LABEL} x="291" y="59" textAnchor="middle">LLM</text>
      </svg>
    </div>
  );
}

// ToolForge-LLM: the exact JSON shape the fine-tuned model is trained to emit
export function ToolCallCard() {
  const k = 'text-teal-700 dark:text-teal-300';
  const v = 'text-zinc-800 dark:text-zinc-100';
  return (
    <div className={FRAME}>
      <pre className="rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 font-mono text-[10px] leading-[1.55] text-zinc-400 shadow-sm dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-500">
        <span className="block text-[9px]">{'// qwen2.5-7b + lora → '}<span className={k}>tool call</span></span>
        {'{"'}<span className={k}>tool_calls</span>{'": [{'}
        {'\n  "'}<span className={k}>name</span>{'": "'}<span className={v}>search_flights</span>{'",'}
        {'\n  "'}<span className={k}>arguments</span>{'": {"'}<span className={k}>to</span>{'": "'}<span className={v}>BLR</span>{'"}'}
        {'\n}]}'}
        <span className="ml-0.5 inline-block h-3 w-1.5 translate-y-0.5 animate-pulse bg-teal-500 motion-reduce:animate-none" aria-hidden="true" />
      </pre>
    </div>
  );
}

// MedXpert: retrieval recall before and after fine-tuning CLIP on MIMIC-CXR (figures from the
// project's README). A dumbbell per k: hollow ring = zero-shot, filled dot = fine-tuned, one hue
// in two shades. Fine-tuned values are labelled; both are in each row's tooltip and in a
// screen-reader table.
const RECALL = [
  { k: 'R@1', before: 12.4, after: 34.7 },
  { k: 'R@5', before: 28.1, after: 61.2 },
  { k: 'R@10', before: 41.5, after: 75.9 },
];
const X0 = 46;
const X1 = 292;
const xOf = (pct) => X0 + (pct / 100) * (X1 - X0);

export function RecallDumbbell() {
  return (
    <div className={FRAME}>
      <svg viewBox="0 0 320 112" className="h-full w-full max-w-[340px] px-3" aria-hidden="true">
        <g className="font-mono text-[8px]">
          <circle cx="14" cy="13" r="3.5" className="fill-zinc-50 stroke-teal-500 dark:fill-zinc-900 dark:stroke-teal-600" strokeWidth="2" />
          <text x="22" y="16" className="fill-zinc-500 dark:fill-zinc-400">zero-shot</text>
          <circle cx="80" cy="13" r="4" className="fill-teal-700 dark:fill-teal-300" />
          <text x="88" y="16" className="fill-zinc-500 dark:fill-zinc-400">fine-tuned CLIP</text>
          <text x="306" y="16" textAnchor="end" className="fill-zinc-400 dark:fill-zinc-500">recall · test set</text>
        </g>
        {RECALL.map(({ k, before, after }, i) => {
          const y = 40 + i * 25;
          return (
            <g key={k}>
              <title>{`${k}: zero-shot ${before}% → fine-tuned ${after}%`}</title>
              <rect x="0" y={y - 11} width="320" height="22" className="fill-transparent" />
              <text x="8" y={y + 3} className="fill-zinc-500 font-mono text-[8.5px] dark:fill-zinc-400">{k}</text>
              <line x1={X0} x2={X1} y1={y} y2={y} className="stroke-zinc-200 dark:stroke-white/10" strokeWidth="1" />
              <line x1={xOf(before)} x2={xOf(after)} y1={y} y2={y} className="stroke-teal-600/40 dark:stroke-teal-400/40" strokeWidth="2" />
              <circle cx={xOf(before)} cy={y} r="4" className="fill-zinc-50 stroke-teal-500 dark:fill-zinc-900 dark:stroke-teal-600" strokeWidth="2" />
              <circle cx={xOf(after)} cy={y} r="4.5" className="fill-teal-700 dark:fill-teal-300" />
              <text x={xOf(after) + 9} y={y + 3} className="fill-zinc-800 font-mono text-[8.5px] font-medium dark:fill-zinc-100">{`${after}%`}</text>
            </g>
          );
        })}
      </svg>
      <table className="sr-only">
        <caption>Retrieval recall on the MIMIC-CXR test set, zero-shot CLIP versus fine-tuned CLIP</caption>
        <thead>
          <tr>
            <th scope="col">Metric</th>
            <th scope="col">Zero-shot</th>
            <th scope="col">Fine-tuned</th>
          </tr>
        </thead>
        <tbody>
          {RECALL.map(({ k, before, after }) => (
            <tr key={k}>
              <th scope="row">{k}</th>
              <td>{before}%</td>
              <td>{after}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// AIOS-LSFS (local): an illustrative terminal session with the operations added on top of the
// original LSFS — natural-language commands turned into file-system calls.
const SESSION = [
  ['lock notes.txt for 30 minutes', 'read-only · unlocks itself in 30 min'],
  ['roll back report.txt to yesterday 6 pm', 'restored the earlier version'],
  ['find 3 files about machine learning', '3 matches · semantic search'],
];

export function TerminalSession() {
  return (
    <div className="relative flex h-44 flex-col justify-center overflow-hidden border-b border-zinc-200 bg-zinc-950 px-5 py-4 font-mono text-[11px] leading-relaxed sm:h-auto sm:min-h-[15rem] sm:border-b-0 sm:border-r dark:border-white/10">
      <p className="mb-2 flex items-center justify-between text-[9.5px] uppercase tracking-wider text-zinc-500">
        <span>lsfs terminal · example session</span>
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-1.5 w-1.5 rounded-full bg-zinc-700" />
          <span className="h-1.5 w-1.5 rounded-full bg-zinc-700" />
          <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
        </span>
      </p>
      {SESSION.map(([command, result]) => (
        <div key={command} className="mt-1.5">
          <p className="text-zinc-200">
            <span className="text-teal-400">lsfs&gt;</span> {command}
          </p>
          <p className="pl-3 text-zinc-500">
            <span className="text-teal-400">✓</span> {result}
          </p>
        </div>
      ))}
      <p className="mt-1.5 text-teal-400">
        lsfs&gt;
        <span className="ml-1 inline-block h-3 w-1.5 translate-y-0.5 animate-pulse bg-teal-400 motion-reduce:animate-none" aria-hidden="true" />
      </p>
    </div>
  );
}
