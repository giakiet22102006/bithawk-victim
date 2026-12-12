import { cn } from '@/lib/utils';

/** Hand-placed around the header and headline: x, y, radius, opacity. */
const STARS = [
  [116, 150, 1.1, 0.4],
  [60, 250, 0.9, 0.5],
  [158, 272, 1.2, 0.9],
  [118, 308, 1, 0.6],
  [210, 190, 0.8, 0.5],
  [264, 372, 0.9, 0.5],
  [40, 420, 1, 0.4],
  [226, 470, 1.1, 0.5],
  [350, 138, 1, 0.5],
  [412, 132, 1, 0.5],
  [460, 125, 1.2, 0.9],
  [560, 98, 0.9, 0.5],
  [660, 112, 1, 0.5],
  [759, 119, 1.1, 0.5],
  [812, 104, 1.3, 1],
  [914, 126, 1.1, 0.7],
  [1043, 130, 1, 0.5],
  [1116, 112, 0.9, 0.4],
  [1237, 107, 1.2, 0.6],
  [1367, 108, 1.3, 0.9],
  [1381, 304, 1.4, 0.8],
  [1460, 314, 1, 0.5],
  [1546, 118, 1.2, 0.9],
  [1560, 250, 1, 0.6],
  [1500, 420, 1.2, 0.7],
  [1369, 501, 1.2, 0.9],
  [1420, 390, 0.8, 0.5],
  [1330, 210, 0.9, 0.6],
  [1574, 350, 0.9, 0.5],
  [80, 96, 1, 0.6],
];

export default function Stars({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1600 560"
      preserveAspectRatio="xMidYMin slice"
      fill="#fff"
      className={cn('pointer-events-none absolute top-0 left-0 -z-10 h-140 w-full', className)}
    >
      {STARS.map(([cx, cy, r, opacity]) => (
        <circle key={cx} cx={cx} cy={cy} r={r} opacity={opacity} />
      ))}
    </svg>
  );
}
