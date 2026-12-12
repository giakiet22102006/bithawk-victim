import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/** Folded-paper faces, left wing to right wing. */
const FACES = [
  'M3.5 8.5 12.8 12 7.5 14.7Z',
  'M7.5 14.7 12.8 12 12.2 16.8Z',
  'M12.8 12 16 13.8 12.2 16.8Z',
  'M12.8 12 16 7.5 16 13.8Z',
  'M16 7.5 19.2 12 16 13.8Z',
  'M19.2 12 16 13.8 19.8 16.8Z',
  'M12.2 16.8 16 13.8 16 25.5Z',
  'M19.2 12 28.5 8.5 24.5 14.7Z',
  'M19.2 12 24.5 14.7 19.8 16.8Z',
  'M19.8 16.8 16 13.8 16 25.5Z',
];

const SHADES = {
  light: ['#fff', '#dfe8fd', '#c3d3fa', '#fff', '#e6edfe', '#b9cbf8', '#93aef2', '#d2defc', '#a3bbf5', '#7f9eec'],
  blue: ['#5f86ee', '#3f68da', '#2c54cf', '#8fadf7', '#4b74e2', '#2648b4', '#1d3a97', '#3159cc', '#2446ad', '#183080'],
};

interface HawkProps extends ComponentProps<'svg'> {
  /** `light` for dark skies, `blue` for bright ones. */
  shade: keyof typeof SHADES;
}

/** The logo's hawk, folded from paper. Decorative. */
export default function Hawk({ shade, className, ...props }: HawkProps) {
  return (
    <svg
      aria-hidden
      viewBox="3 7 26 19"
      strokeWidth=".06"
      strokeLinejoin="round"
      className={cn('overflow-visible', className)}
      {...props}
    >
      {FACES.map((d, index) => (
        <path key={d} d={d} fill={SHADES[shade][index]} stroke={SHADES[shade][index]} />
      ))}
    </svg>
  );
}
