import { cn } from '@/lib/utils';

const variants = {
  primary: 'bg-action text-on-action hover:bg-action-hover shadow-[0_12px_28px_-12px_rgb(11_20_51/0.6)]',
  secondary: 'border-line text-ink hover:border-ink border',
  danger: 'bg-danger text-white hover:bg-[#8c1d17]',
};

export type ButtonVariant = keyof typeof variants;

/** Colors follow the surrounding [data-tone], so one button works on every background. */
export const getButtonClass = (variant: ButtonVariant = 'primary', className?: string) =>
  cn(
    'rounded-control inline-flex min-h-13 cursor-pointer items-center justify-center gap-2.5 px-7 font-semibold whitespace-nowrap transition-colors duration-200',
    variants[variant],
    className,
  );
