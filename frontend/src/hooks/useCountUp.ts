import { useEffect, useRef, useState } from 'react';

interface CountUpOptions {
  /** Where the first run starts. */
  from?: number;
  /** Milliseconds before the first run. */
  delay?: number;
  duration?: number;
  /** For the runs after the first one. */
  updateDuration?: number;
  /** Holds still while true. */
  isWaiting?: boolean;
  /** Maps progress 0-1 to progress 0-1. */
  ease?: (progress: number) => number;
}

const easeOut = (progress: number) => 1 - (1 - progress) ** 3;

/** A number that runs to `value` once, then glides to each new value. */
export function useCountUp(
  value: number,
  {
    from = 0,
    delay = 0,
    duration = 1100,
    updateDuration = 250,
    isWaiting = false,
    ease = easeOut,
  }: CountUpOptions = {},
) {
  const [displayed, setDisplayed] = useState(from);
  const current = useRef(from);
  const hasRun = useRef(false);

  useEffect(() => {
    if (isWaiting) return;
    const isInstant = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const length = isInstant ? 1 : hasRun.current ? updateDuration : duration;
    const start = current.current;
    const startedAt = performance.now() + (isInstant || hasRun.current ? 0 : delay);
    let frame = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - startedAt) / length));
      current.current = start + (value - start) * ease(progress);
      setDisplayed(current.current);
      if (progress < 1) frame = requestAnimationFrame(tick);
      else hasRun.current = true;
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    /* The timing options only matter when a run starts. */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, isWaiting]);

  return displayed;
}
