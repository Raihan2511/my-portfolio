// A system's data flow drawn as a small pipeline on a grid, with a pulse moving along each
// link. Used for projects without a screenshot and for the featured build in Experience.
export default function FlowDiagram({ steps, className = '', compact = false }) {
  const box = compact
    ? 'h-11 min-w-[2.5rem] px-1 text-[8.5px] sm:min-w-[3rem] sm:text-[9px]'
    : 'h-14 min-w-[2.75rem] px-1.5 text-[9px] sm:min-w-[3.5rem] sm:px-2 sm:text-[10px]';
  return (
    <div className={`bg-grid flex min-w-0 items-center justify-center bg-zinc-50 dark:bg-zinc-900/60 ${compact ? 'p-3' : 'p-4 sm:p-6'} ${className}`}>
      <ol className="flex w-full max-w-md items-center justify-between" aria-label={`Pipeline: ${steps.join(' to ')}`}>
        {steps.map((step, i) => (
          <li key={step} className="flex flex-1 items-center last:flex-none">
            <span
              className={`flex flex-col items-center justify-center rounded-lg border border-teal-700/30 bg-white text-center font-mono uppercase leading-tight tracking-wide text-teal-800 shadow-sm dark:border-teal-400/30 dark:bg-zinc-950 dark:text-teal-300 ${box}`}
            >
              <span className="text-[8px] text-zinc-400 dark:text-zinc-500">0{i + 1}</span>
              {step}
            </span>
            {i < steps.length - 1 && (
              <span aria-hidden="true" className="relative mx-1 h-px min-w-[8px] flex-1 bg-teal-700/30 dark:bg-teal-400/30">
                <span
                  className="absolute -top-[3px] left-0 h-[7px] w-[7px] animate-flow rounded-full bg-teal-500 motion-reduce:hidden"
                  style={{ animationDelay: `${i * 0.5}s` }}
                />
              </span>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
