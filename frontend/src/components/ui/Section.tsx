import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import Container from './Container';

interface SectionProps {
  id: string;
  title: string;
  description?: string;
  className?: string;
  children: ReactNode;
}

export default function Section({ id, title, description, className, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn('py-18 sm:py-24', className)}>
      <Container>
        <div className="mb-10 grid gap-4 sm:mb-14 lg:grid-cols-2 lg:gap-16">
          <h2 id={`${id}-title`} className="text-[1.75rem] leading-tight tracking-tight sm:text-4xl sm:leading-tight">
            {title}
          </h2>
          {description && <p className="max-w-prose text-lg lg:pt-1.5">{description}</p>}
        </div>
        {children}
      </Container>
    </section>
  );
}
