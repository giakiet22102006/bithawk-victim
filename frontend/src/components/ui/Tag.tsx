import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

const tones = {
  sky: 'bg-sky text-[#1d3d9d]',
  warm: 'bg-[#ffeccd] text-[#7a4800]',
  green: 'bg-[#dff3e8] text-success',
  red: 'bg-[#fdeeec] text-[#8c1d17]',
};

export default function Tag({ tone = 'sky', children }: { tone?: keyof typeof tones; children: ReactNode }) {
  return (
    <span className={cn('rounded-lg px-2.25 py-0.75 text-sm font-semibold whitespace-nowrap', tones[tone])}>
      {children}
    </span>
  );
}
