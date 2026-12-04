// Shared wrapper so every section has the same spacing and heading style.
export default function Section({ id, title, children }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-20 lg:scroll-mt-8 py-14 lg:py-20 border-b border-zinc-200 dark:border-zinc-800/80"
    >
      <h2
        id={`${id}-title`}
        className="mb-8 text-xs font-semibold uppercase tracking-[0.2em] text-teal-700 dark:text-teal-400"
      >
        {title}
      </h2>
      {children}
    </section>
  );
}
