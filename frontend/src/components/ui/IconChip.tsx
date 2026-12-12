import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

const tones = {
  sky: 'bg-sky text-cobalt',
  warm: 'bg-[#ffeccd] text-[#8a5200]',
  night: 'bg-night text-white',
  glass: 'bg-white/12 text-white',
  green: 'bg-[#dff3e8] text-success',
  red: 'bg-[#fdeeec] text-danger',
};

const sizes = {
  md: { box: 'size-9.5 rounded-[11px]', icon: 19 },
  ml: { box: 'size-11 rounded-[13px]', icon: 22 },
  lg: { box: 'size-13 rounded-[15px]', icon: 25 },
};

interface IconChipProps {
  icon: LucideIcon;
  tone?: keyof typeof tones;
  size?: keyof typeof sizes;
  /** For entrances. */
  className?: string;
  delay?: number;
}

/** Decorative icon on a soft tile. Put the meaning in the text beside it. */
export default function IconChip({ icon: Icon, tone = 'sky', size = 'md', className, delay }: IconChipProps) {
  return (
    <span
      className={cn('grid shrink-0 place-items-center', sizes[size].box, tones[tone], className)}
      style={delay === undefined ? undefined : { animationDelay: `${delay}ms` }}
    >
      <Icon size={sizes[size].icon} strokeWidth={1.75} aria-hidden />
    </span>
  );
}
