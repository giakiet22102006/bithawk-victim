import type { ComponentProps } from 'react';
import { Link } from 'react-router';
import { cn } from '@/lib/utils';

const variants = {
  primary: 'bg-accent text-white hover:bg-accent-strong',
  secondary: 'border border-line bg-canvas text-ink hover:border-mark-muted',
  inverse: 'bg-canvas text-ink hover:bg-accent-soft',
};

interface ButtonLinkProps extends ComponentProps<typeof Link> {
  variant?: keyof typeof variants;
}

export default function ButtonLink({ variant = 'primary', className, ...props }: ButtonLinkProps) {
  return (
    <Link
      className={cn(
        'rounded-control inline-flex min-h-11 items-center justify-center gap-2 px-5 text-[0.9375rem] font-medium whitespace-nowrap transition-colors duration-200',
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
