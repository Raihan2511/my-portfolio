// Small rounded tech tags used under experience, project and skill entries.
export default function Tags({ items, label = 'Technologies used', className = '' }) {
  return (
    <ul className={`flex flex-wrap gap-1.5 ${className}`} aria-label={label}>
      {items.map((item) => (
        <li key={item} className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-medium leading-none text-teal-800 dark:bg-teal-400/10 dark:text-teal-300">
          {item}
        </li>
      ))}
    </ul>
  );
}
