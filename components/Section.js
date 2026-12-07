// Shared wrapper for each content section: a numbered mono label over a bold title. On mobile
// the label bar sticks to the top while its section scrolls.
export default function Section({ id, index, label, title, children }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="mb-20 scroll-mt-16 md:mb-28 lg:scroll-mt-12">
      <div className="sticky top-0 z-20 -mx-6 bg-white/80 px-6 py-3 backdrop-blur sm:-mx-12 sm:px-12 lg:static lg:mx-0 lg:bg-transparent lg:px-0 lg:py-0 lg:backdrop-blur-none dark:bg-zinc-950/80 lg:dark:bg-transparent">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">
          <span className="text-teal-700 dark:text-teal-400">{index}</span> · {label}
        </p>
      </div>
      <h2 id={`${id}-title`} className="mb-8 mt-2 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-100">
        {title}
      </h2>
      {children}
    </section>
  );
}
