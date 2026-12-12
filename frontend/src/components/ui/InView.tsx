import type { ComponentProps } from 'react';
import { useInView } from '@/hooks/useInView';

interface InViewProps extends ComponentProps<'div'> {
  /** Share of the element that must be visible before it plays, 0-1. */
  threshold?: number;
}

/**
 * Plays the `rise`, `wipe-x` and `wipe-y` entrances of itself and its children once it is scrolled to.
 * Stagger children with Tailwind's `delay-*`.
 */
export default function InView({ threshold, ...props }: InViewProps) {
  const { ref, inView } = useInView<HTMLDivElement>(threshold);
  return <div ref={ref} data-in-view={inView} {...props} />;
}
