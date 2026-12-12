import type { ReactNode } from 'react';
import { useId } from 'react';

interface SectionProps {
  title: string;
  note: string;
  /** Entrance delay in milliseconds. */
  delay: number;
  children: ReactNode;
}

/** A group of settings: what it is on the left, the controls on the right. */
export default function Section({ title, note, delay, children }: SectionProps) {
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      className="animate-enter-rise border-line grid gap-x-7 gap-y-3 border-b py-4.5 last:border-b-0 min-[56rem]:grid-cols-[15rem_minmax(0,1fr)] sm:py-6"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div>
        <h2 id={id} className="type-display text-lg leading-snug">
          {title}
        </h2>
        <p className="mt-1 text-sm">{note}</p>
      </div>
      <div data-tone="paper" className="shadow-card min-w-0 divide-y divide-[#eef2fd] overflow-hidden rounded-[20px]">
        {children}
      </div>
    </section>
  );
}

interface RowProps {
  title: string;
  note: string;
  /** The control, on the right. */
  children: ReactNode;
}

export function Row({ title, note, children }: RowProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4.5 gap-y-3 px-4 py-4 sm:px-5.5">
      <p className="min-w-48 flex-1">
        <span className="text-ink block font-semibold">{title}</span>
        <span className="block text-[0.8438rem] leading-normal">{note}</span>
      </p>
      {children}
    </div>
  );
}
