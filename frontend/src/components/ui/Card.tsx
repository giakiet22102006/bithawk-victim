import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/** White panel of the signed-in app. */
export default function Card({ className, ...props }: ComponentProps<'section'>) {
  return (
    <section
      data-tone="paper"
      className={cn('shadow-card rounded-[22px] px-5 py-5.5 sm:px-7 sm:py-6.5', className)}
      {...props}
    />
  );
}
