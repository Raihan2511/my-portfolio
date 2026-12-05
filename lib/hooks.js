import { useEffect, useRef, useState } from 'react';
import { NAV_LINKS } from './site';

// Highlights the section currently in view: the last one whose top has scrolled past
// 35% of the viewport (none while the hero is showing), or the final one at the bottom.
// Shared by the mobile top bar (Nav) and the desktop sidebar (Sidebar).
export function useActiveSection() {
  const [active, setActive] = useState(null);

  useEffect(() => {
    const update = () => {
      const line = window.innerHeight * 0.35;
      let current = null;
      for (const { id } of NAV_LINKS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (atBottom) current = NAV_LINKS[NAV_LINKS.length - 1].id;
      setActive(current);
    };
    const frame = requestAnimationFrame(update); // not synchronously in the effect
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return active;
}

// A line that fills as the page scrolls; written straight to the DOM through the returned
// ref. axis 'x' grows left→right, 'y' grows top→bottom.
export function useScrollProgress(axis = 'x') {
  const ref = useRef(null);
  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (ref.current) ref.current.style.transform = axis === 'y' ? `scaleY(${p})` : `scaleX(${p})`;
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [axis]);
  return ref;
}
