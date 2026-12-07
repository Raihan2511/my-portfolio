import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Terminal } from 'lucide-react';
import { AGENT_RUN, AGENT_STEP, emit } from '../lib/events';

// A simulated agent run. Each step is logged here and announced with AGENT_STEP, which the
// 3D scene turns into messages flying between hub nodes. Clearly labelled as a simulation:
// these tasks illustrate how the systems work, they are not live output.
// `hubs` are the hub nodes that open this run when clicked; any other hub (planner) and the
// command palette take the next run in turn.
const RUNS = [
  {
    task: 'Handle a customer call about a delayed order',
    hubs: ['voice'],
    steps: [
      ['planner', 'split into 3 steps: identify → check → respond'],
      ['voice', 'streaming speech-to-text · intent = order_status'],
      ['retriever', 'hybrid search · matching order found'],
      ['tools', 'shipping.track(order) → out for delivery'],
      ['evaluator', 'answer grounded in tool output ✓'],
      ['voice', 'streaming text-to-speech reply'],
      ['memory', 'saved preference: SMS updates'],
    ],
  },
  {
    task: 'Compare two retrieval strategies and write a brief',
    hubs: ['retriever', 'evaluator'],
    steps: [
      ['planner', 'decompose into 4 sub-tasks'],
      ['retriever', 'vector + keyword search · fused with RRF'],
      ['tools', 'run_eval(strategy_a, strategy_b)'],
      ['evaluator', '2 claims lack sources → retry'],
      ['retriever', 'added 2 citations'],
      ['evaluator', 'every claim cited ✓'],
      ['memory', 'brief saved'],
    ],
  },
  {
    task: 'Prove what an agent did',
    hubs: ['tools', 'memory'],
    steps: [
      ['planner', 'capture the run as OpenTelemetry spans'],
      ['tools', 'sign spans with Ed25519 at the source'],
      ['memory', 'hash-chain events · Merkle batch'],
      ['tools', 'anchor batch root on-chain'],
      ['evaluator', 'offline proof verification ✓'],
    ],
  },
];

const STEP_MS = 750;

export default function AgentConsole() {
  const [runIndex, setRunIndex] = useState(0);
  const [lines, setLines] = useState([]);
  const [running, setRunning] = useState(false);
  const timers = useRef([]);
  const nextRun = useRef(0);
  const logRef = useRef(null);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const start = (fromHub) => {
    clearTimers();
    const matched = RUNS.findIndex((r) => r.hubs.includes(fromHub));
    const index = matched >= 0 ? matched : nextRun.current;
    nextRun.current = (index + 1) % RUNS.length;
    const run = RUNS[index];
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setRunIndex(index);
    setRunning(true);

    if (reduce) {
      setLines(run.steps.map(([hub, text]) => ({ hub, text })));
      emit(AGENT_STEP, { from: null, to: run.steps[run.steps.length - 1][0] });
      setRunning(false);
      return;
    }

    setLines([]);
    let previous = fromHub || null;
    run.steps.forEach(([hub, text], i) => {
      const from = previous;
      previous = hub;
      timers.current.push(
        setTimeout(() => {
          setLines((current) => [...current, { hub, text }]);
          emit(AGENT_STEP, { from, to: hub });
        }, (i + 1) * STEP_MS),
      );
    });
    timers.current.push(setTimeout(() => setRunning(false), (run.steps.length + 1) * STEP_MS));
  };

  // Start one run shortly after load, and whenever something asks for one (a hub click,
  // the command palette). `start` is read through a ref so the listener stays stable.
  const startRef = useRef(start);
  useEffect(() => {
    startRef.current = start;
  });
  useEffect(() => {
    const onRun = (e) => startRef.current(e.detail && e.detail.from);
    window.addEventListener(AGENT_RUN, onRun);
    const first = setTimeout(() => startRef.current(null), 1800);
    return () => {
      window.removeEventListener(AGENT_RUN, onRun);
      clearTimeout(first);
      timers.current.forEach(clearTimeout);
    };
  }, []);

  // Keep the newest line in view
  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  const run = RUNS[runIndex];
  const done = !running && lines.length === run.steps.length;

  return (
    <div className="w-full overflow-hidden rounded-xl border border-zinc-200 bg-white/80 shadow-2xl shadow-teal-900/10 backdrop-blur-md lg:w-[380px] dark:border-white/10 dark:bg-zinc-950/70">
      <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-2.5 dark:border-white/10">
        <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-zinc-500">
          <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
          agent run · simulated
        </p>
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-zinc-300 dark:bg-zinc-700" />
          <span className="h-2 w-2 rounded-full bg-zinc-300 dark:bg-zinc-700" />
          <span className={`h-2 w-2 rounded-full ${running ? 'animate-pulse bg-teal-500' : 'bg-zinc-300 dark:bg-zinc-700'}`} />
        </span>
      </div>

      <div className="px-4 pt-3 font-mono text-[12px]">
        <p className="text-zinc-500">
          <span className="text-teal-700 dark:text-teal-400">task</span> {run.task}
        </p>
      </div>
      <ol ref={logRef} aria-live="polite" className="h-[172px] space-y-1 overflow-y-auto lg:h-[124px] xl:h-[172px] px-4 py-3 font-mono text-[12px] leading-relaxed">
        {lines.map(({ hub, text }, i) => (
          <li key={`${runIndex}-${i}`} className="flex gap-2 animate-rise [animation-duration:0.35s]">
            <span className="w-[72px] flex-shrink-0 text-teal-700 dark:text-teal-400">{hub}</span>
            <span className="text-zinc-700 dark:text-zinc-300">{text}</span>
          </li>
        ))}
        {running && (
          <li className="text-zinc-400" aria-hidden="true">
            <span className="animate-pulse">▍</span>
          </li>
        )}
        {done && <li className="text-zinc-500">✓ done</li>}
      </ol>

      <div className="flex items-center justify-between border-t border-zinc-200 px-4 py-2.5 dark:border-white/10">
        <p className="text-[11px] text-zinc-500">Click voice, retriever or tools</p>
        <button
          type="button"
          onClick={() => start(null)}
          disabled={running}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-teal-700 transition hover:bg-teal-50 disabled:opacity-40 dark:text-teal-300 dark:hover:bg-teal-400/10"
        >
          {lines.length ? <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
          {lines.length ? 'Run another task' : 'Run'}
        </button>
      </div>
    </div>
  );
}
