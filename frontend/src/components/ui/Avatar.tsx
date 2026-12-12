import { cn } from '@/lib/utils';

/** The user's initial on a warm disc. Put the name in the text beside it. */
export default function Avatar({ initial, className }: { initial: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid size-8.5 shrink-0 place-items-center rounded-full bg-linear-140 from-[#ffd59a] to-[#f0a64a] font-semibold text-[#5b3500] uppercase',
        className,
      )}
    >
      {initial}
    </span>
  );
}
