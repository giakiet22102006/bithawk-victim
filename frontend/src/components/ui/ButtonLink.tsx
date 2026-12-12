import type { ComponentProps } from 'react';
import { Link } from 'react-router';
import { cn } from '@/lib/utils';

const variants = {
  primary: 'bg-action text-on-action hover:bg-action-hover shadow-[0_12px_28px_-12px_rgb(11_20_51/0.6)]',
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
        'rounded-control inline-flex min-h-13 items-center justify-center px-7 font-semibold whitespace-nowrap transition-colors duration-200',
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
