import { useCountUp } from '@/hooks/useCountUp';
import { useInView } from '@/hooks/useInView';
import { useIntro } from '@/hooks/useIntro';

interface CountUpProps {
  value: number;
  /** Where the first run starts. */
  from?: number;
  delay?: number;
  duration?: number;
  /** Start at once instead of waiting to be scrolled to. */
  isEager?: boolean;
  format: (value: number) => string;
}

/** Counts to `value` when scrolled to, then glides to each new value. Screen readers only get the final one. */
export default function CountUp({ value, from, delay, duration, isEager, format }: CountUpProps) {
  const { ref, inView } = useInView<HTMLSpanElement>();
  const { isCovered } = useIntro();
  const displayed = useCountUp(value, { from, delay, duration, isWaiting: isCovered || !(isEager || inView) });

  return (
    <span ref={ref} className="whitespace-nowrap tabular-nums">
      <span className="sr-only">{format(value)}</span>
      <span aria-hidden>{format(displayed)}</span>
    </span>
  );
}
