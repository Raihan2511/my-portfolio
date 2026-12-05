import { useRef } from 'react';

// A card that tilts in 3D toward the mouse and shows a soft spotlight under the cursor.
// Mouse only (touch scrolling stays untouched) and off for reduced-motion visitors.
export default function TiltCard({ children, className = '' }) {
  const ref = useRef(null);

  const onPointerMove = (e) => {
    const el = ref.current;
    if (!el || e.pointerType !== 'mouse') return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    el.style.setProperty('--mx', `${px * 100}%`);
    el.style.setProperty('--my', `${py * 100}%`);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el.style.transform = `perspective(1000px) rotateX(${(0.5 - py) * 5}deg) rotateY(${(px - 0.5) * 7}deg) translateY(-3px)`;
  };

  const onPointerLeave = () => {
    if (ref.current) ref.current.style.transform = '';
  };

  return (
    <div
      ref={ref}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={`group relative h-full rounded-2xl border border-zinc-200 bg-white transition-[transform,border-color,box-shadow] duration-300 ease-out hover:border-teal-600/40 hover:shadow-xl hover:shadow-teal-900/5 dark:border-white/10 dark:bg-zinc-900/80 backdrop-blur-sm dark:hover:border-teal-400/30 ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: 'radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), rgba(45, 212, 191, 0.10), transparent 45%)' }}
      />
      <div className="relative h-full">{children}</div>
    </div>
  );
}
