import { useEffect, useRef } from 'react';

// A soft teal glow that follows the mouse. Only for fine pointers (not touch) and not for
// visitors who prefer reduced motion. Moves through a ref, so React never re-renders.
export default function CursorGlow() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduce) return undefined;

    let x = -1000;
    let y = -1000;
    let cx = x;
    let cy = y;
    let frame = 0;
    const tick = () => {
      cx += (x - cx) * 0.18;
      cy += (y - cy) * 0.18;
      el.style.transform = `translate3d(${cx - 300}px, ${cy - 300}px, 0)`;
      frame = Math.abs(x - cx) + Math.abs(y - cy) > 0.5 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      if (x === -1000) {
        cx = e.clientX;
        cy = e.clientY;
      }
      x = e.clientX;
      y = e.clientY;
      el.style.opacity = '1';
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const onLeave = () => {
      el.style.opacity = '0';
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-0 h-[600px] w-[600px] rounded-full opacity-0 transition-opacity duration-500 [background:radial-gradient(circle,rgba(20,184,166,0.07),transparent_60%)] dark:[background:radial-gradient(circle,rgba(45,212,191,0.07),transparent_60%)]"
    />
  );
}
