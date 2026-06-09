import { useEffect, useRef, useState } from 'react';

/**
 * Animate a number counting up from 0 to `target` over `duration` ms.
 * Triggers when the returned ref enters the viewport. Honors prefers-reduced-motion.
 */
export function useCountUp(target: number, duration = 1500) {
  const [value, setValue] = useState(0);
  const ref = useRef<HTMLElement | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (!ref.current || started.current) return;
    const node = ref.current;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { setValue(target); started.current = true; return; }

    const observer = new IntersectionObserver(entries => {
      const e = entries[0];
      if (!e.isIntersecting || started.current) return;
      started.current = true;

      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        // ease-out cubic
        const eased = 1 - Math.pow(1 - t, 3);
        setValue(Math.round(target * eased));
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      observer.disconnect();
    }, { threshold: 0.3 });

    observer.observe(node);
    return () => observer.disconnect();
  }, [target, duration]);

  return { ref, value };
}
