import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  title: string;
  subtitle: ReactNode;
  action?: ReactNode;
  className?: string;
}

export default function PageHeader({ title, subtitle, action, className }: PageHeaderProps) {
  return (
    <header className={cn('mb-4 flex items-center justify-between gap-4 lg:mb-6', className)}>
      <div className="min-w-0">
        <h1 className="type-display text-[1.6rem] leading-tight break-words lg:text-[2rem]">{title}</h1>
        <p className="mt-0.75">{subtitle}</p>
      </div>
      {action}
    </header>
  );
}
