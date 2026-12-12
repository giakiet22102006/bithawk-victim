import type { LucideIcon } from 'lucide-react';
import type { ComponentProps } from 'react';
import IconChip from '@/components/ui/IconChip';
import { cn } from '@/lib/utils';

interface FloatingNoteProps {
  icon: LucideIcon;
  tone?: ComponentProps<typeof IconChip>['tone'];
  title: string;
  note: string;
  className: string;
}

/** A notification hovering beside the dashboard, on screens wide enough to hold it. */
export default function FloatingNote({ icon, tone, title, note, className }: FloatingNoteProps) {
  return (
    <div
      data-tone="paper"
      className={cn(
        'animate-bob shadow-float absolute hidden items-center gap-3.5 rounded-2xl py-3.5 pr-5 pl-3.5 text-[0.9063rem] leading-normal xl:flex',
        className,
      )}
    >
      <IconChip icon={icon} tone={tone} />
      <p>
        <span className="text-ink block font-semibold">{title}</span>
        {note}
      </p>
    </div>
  );
}
