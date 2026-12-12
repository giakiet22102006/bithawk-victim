import { X } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { useModal } from '@/hooks/useModal';
import { cn } from '@/lib/utils';

interface DialogProps {
  title: string;
  onClose: () => void;
  /** Width, and anything else about the panel. */
  className?: string;
  children: ReactNode;
}

/** Modal panel, open for as long as it is mounted. */
export default function Dialog({ title, onClose, className, children }: DialogProps) {
  const modal = useModal(onClose);
  const titleId = useId();
  return (
    <dialog
      {...modal}
      data-tone="paper"
      aria-labelledby={titleId}
      className={cn(
        'animate-pop m-auto max-h-[calc(100dvh-1.75rem)] w-[min(28rem,100%-1.75rem)] overflow-auto rounded-3xl shadow-[0_50px_120px_-20px_rgb(5_10_30/0.6)] backdrop:bg-[rgb(8_15_42/0.55)] backdrop:backdrop-blur-xs',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-4 pt-4.5 pr-3 pl-5 sm:pt-6 sm:pr-5.5 sm:pl-8">
        <h2 id={titleId} className="type-display text-2xl leading-tight">
          {title}
        </h2>
        <button
          type="button"
          aria-label="Đóng"
          onClick={onClose}
          className="hover:bg-ice hover:text-ink grid size-11 shrink-0 cursor-pointer place-items-center rounded-[11px] transition-colors"
        >
          <X size={22} strokeWidth={1.75} aria-hidden />
        </button>
      </div>
      {children}
    </dialog>
  );
}
