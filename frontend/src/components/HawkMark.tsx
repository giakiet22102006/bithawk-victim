import type { ComponentProps } from 'react';

/** The hawk from the logo without its tile, in the current text color. Decorative. */
export default function HawkMark(props: ComponentProps<'svg'>) {
  return (
    <svg aria-hidden viewBox="3.5 7.5 25 18" fill="currentColor" {...props}>
      <path d="M3.5 8.5 12.8 12 16 7.5l3.2 4.5 9.3-3.5-4 6.2-4.7 2.1L16 25.5l-3.8-8.7-4.7-2.1z" />
    </svg>
  );
}
