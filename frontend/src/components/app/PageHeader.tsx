import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  subtitle: string;
  action?: ReactNode;
}

export default function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  return (
    <header className="mb-4 flex items-center justify-between gap-4 lg:mb-6">
      <div className="min-w-0">
        <h1 className="type-display text-[1.6rem] leading-tight break-words lg:text-[2rem]">{title}</h1>
        <p className="mt-0.75">{subtitle}</p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}
