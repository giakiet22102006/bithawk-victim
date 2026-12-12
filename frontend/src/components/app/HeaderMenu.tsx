import { useId, useRef, type MouseEvent, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface HeaderMenuProps {
  /** Names the button for screen readers. */
  label: string;
  trigger: ReactNode;
  className?: string;
  /** Links and anything marked `data-close` close the menu when pressed. */
  children: ReactNode;
}

/** A button in the app header and the panel under it. The browser handles Esc and clicks outside. */
export default function HeaderMenu({ label, trigger, className, children }: HeaderMenuProps) {
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);

  const onClick = ({ target }: MouseEvent) => {
    if ((target as Element).closest('a, [data-close]')) panel.current?.hidePopover();
  };

  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        aria-label={label}
        className={cn('hover:bg-ice hover:text-ink relative cursor-pointer transition-colors duration-200', className)}
      >
        {trigger}
      </button>
      <div
        ref={panel}
        id={id}
        popover="auto"
        data-tone="paper"
        onClick={onClick}
        className="open:animate-pop fixed inset-auto top-15 right-3 m-0 w-80 max-w-[calc(100vw-1.5rem)] origin-top-right rounded-[18px] border-0 p-2 text-left shadow-[0_2px_6px_rgb(11_20_51/0.08),0_30px_60px_-20px_rgb(11_20_51/0.35)] lg:top-16 lg:right-[max(1rem,calc((100vw-15.75rem-80rem)/2+2.5rem))]"
      >
        {children}
      </div>
    </>
  );
}
