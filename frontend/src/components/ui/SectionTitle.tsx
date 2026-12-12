import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export default function SectionTitle({ className, ...props }: ComponentProps<'h2'>) {
  return (
    <h2
      className={cn(
        'type-display text-[2rem] leading-[1.18] sm:text-5xl sm:leading-[1.15] xl:text-[3.25rem]',
        className,
      )}
      {...props}
    />
  );
}
