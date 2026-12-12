import { CircleAlert } from 'lucide-react';
import type { ReactNode } from 'react';

/** What the server refused, above the form. */
export default function AuthAlert({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div
      role="alert"
      className="rounded-control mt-6 flex gap-3 bg-[#fdeeec] px-4 py-3.5 text-[0.9688rem] text-[#8c1d17]"
    >
      <CircleAlert size={21} aria-hidden className="mt-0.5 shrink-0" />
      <div>
        <p className="font-semibold">{title}</p>
        {children}
      </div>
    </div>
  );
}
