import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

const tones = {
  sky: 'bg-sky text-cobalt',
  warm: 'bg-[#ffeccd] text-[#8a5200]',
  night: 'bg-night text-white',
  glass: 'bg-white/12 text-white',
};

interface IconChipProps {
  icon: LucideIcon;
  tone?: keyof typeof tones;
  size?: 'md' | 'lg';
}

/** Decorative icon on a soft tile. Put the meaning in the text beside it. */
export default function IconChip({ icon: Icon, tone = 'sky', size = 'md' }: IconChipProps) {
  return (
    <span
      className={cn(
        'grid shrink-0 place-items-center',
        size === 'md' ? 'size-9.5 rounded-[11px]' : 'size-13 rounded-[15px]',
        tones[tone],
      )}
    >
      <Icon size={size === 'md' ? 19 : 25} strokeWidth={1.75} aria-hidden />
    </span>
  );
}
