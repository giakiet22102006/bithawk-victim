import { useEffect, useRef, useState } from 'react';
import { useInView } from '@/hooks/useInView';

interface CountUpProps {
  value: number;
  /** Where the first run starts. */
  from?: number;
  format: (value: number) => string;
}

const FIRST_RUN_MS = 1100;
const UPDATE_MS = 250;

/** Counts to `value` when scrolled to, then glides to each new value. Screen readers only get the final one. */
export default function CountUp({ value, from = 0, format }: CountUpProps) {
  const { ref, inView } = useInView<HTMLSpanElement>();
  const [displayed, setDisplayed] = useState(from);
  const current = useRef(from);
  const hasRun = useRef(false);

  useEffect(() => {
    if (!inView) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = reducedMotion ? 1 : hasRun.current ? UPDATE_MS : FIRST_RUN_MS;
    const start = current.current;
    const startedAt = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - startedAt) / duration));
      current.current = start + (value - start) * (1 - (1 - progress) ** 3);
      setDisplayed(current.current);
      if (progress < 1) frame = requestAnimationFrame(tick);
      else hasRun.current = true;
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, value]);

  return (
    <span ref={ref} className="whitespace-nowrap tabular-nums">
      <span className="sr-only">{format(value)}</span>
      <span aria-hidden>{format(displayed)}</span>
    </span>
  );
}
