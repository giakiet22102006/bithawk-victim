import type { ComponentProps } from 'react';
import { Link } from 'react-router';
import { cn } from '@/lib/utils';

const variants = {
  primary: 'bg-action text-on-action hover:bg-action-hover',
  secondary: 'border-line text-ink hover:border-ink border',
};

interface ButtonLinkProps extends ComponentProps<typeof Link> {
  variant?: keyof typeof variants;
}

/** Colors follow the surrounding [data-tone], so one button works on every background. */
export default function ButtonLink({ variant = 'primary', className, ...props }: ButtonLinkProps) {
  return (
    <Link
      className={cn(
        'rounded-control inline-flex min-h-12 items-center justify-center px-6 font-medium whitespace-nowrap transition-colors duration-200',
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
