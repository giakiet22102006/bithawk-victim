import { useId, useRef, type MouseEvent, type ReactNode, type ToggleEvent } from 'react';
import { cn } from '@/lib/utils';

interface HeaderMenuProps {
  /** Names the button for screen readers. */
  label: string;
  trigger: ReactNode;
  className?: string;
  /** Links and anything marked `data-close` close the menu when pressed. */
  children: ReactNode;
}

/** A button and the panel under it. The browser handles Esc and clicks outside. */
export default function HeaderMenu({ label, trigger, className, children }: HeaderMenuProps) {
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  /* A popover sits on the top layer, so it is placed by hand: under the button, right edges in line. */
  const onBeforeToggle = ({ newState }: ToggleEvent) => {
    if (newState !== 'open' || !button.current || !panel.current) return;
    const { bottom, right } = button.current.getBoundingClientRect();
    panel.current.style.top = `${bottom + 8}px`;
    panel.current.style.right = `${Math.max(12, document.documentElement.clientWidth - right)}px`;
  };

  const onClick = ({ target }: MouseEvent) => {
    if ((target as Element).closest('a, [data-close]')) panel.current?.hidePopover();
  };

  return (
    <>
      <button
        ref={button}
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
        onBeforeToggle={onBeforeToggle}
        className="open:animate-pop fixed inset-auto m-0 w-80 max-w-[calc(100vw-1.5rem)] origin-top-right rounded-[18px] border-0 p-2 text-left shadow-[0_2px_6px_rgb(11_20_51/0.08),0_30px_60px_-20px_rgb(11_20_51/0.35)]"
      >
        {children}
      </div>
    </>
  );
}
