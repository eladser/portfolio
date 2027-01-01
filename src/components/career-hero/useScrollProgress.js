// 0..1 progress through the hero's pinned stretch. The pin itself is CSS `position: sticky`
// (see CareerHero3D): a pin done in JS lands a frame after Chrome has already scrolled the
// page, and the whole hero flashes one wheel step out of place.

import { useEffect, useState } from 'react';

// Mouse wheels move the page ~100px per notch, which is 7 film frames at once. Two
// followers in a row turn those steps into one glide, without a jolt at each notch.
const GLIDE_MS = 70;

export function useScrollProgress(ref, { distance, scroller }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const sc = scroller.current;
    const shell = ref.current;
    let raf = 0, then = 0, mid = 0, now = 0;

    const target = () => {
      const px = sc.getBoundingClientRect().top - shell.getBoundingClientRect().top;
      return Math.min(1, Math.max(0, px / distance));
    };
    const show = (p) => {
      now = p;
      setProgress(p);
      window.__hero_progress = p;  // for the verbose easter egg
    };
    const step = (t) => {
      const goal = target();
      const k = 1 - Math.exp(-Math.max(0, t - then) / GLIDE_MS);
      then = t;
      mid += (goal - mid) * k;
      const p = now + (mid - now) * k;
      const done = Math.abs(goal - p) * distance < 0.5 && Math.abs(goal - mid) * distance < 0.5;
      if (done) mid = goal;
      show(done ? goal : p);
      raf = done ? 0 : requestAnimationFrame(step);
    };
    const onScroll = () => {
      if (raf) return;
      then = performance.now();
      raf = requestAnimationFrame(step);
    };

    mid = target();
    show(mid);
    sc.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      sc.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [ref, distance, scroller]);

  return progress;
}
