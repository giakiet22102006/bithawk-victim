import { useId } from 'react';
import { cn } from '@/lib/utils';
import { createRidge, type RidgeOptions } from '@/utils/ridge';

const WIDTH = 1600;

interface RidgeLayer extends Omit<RidgeOptions, 'width' | 'height'> {
  /** Sunlit side, shaded side, and what the mountain fades into at its foot. */
  lit: string;
  shade: string;
  fade: string;
  /** How far below the peaks the shading ends, in peak heights. */
  fadeAt?: number;
}

interface RidgesProps {
  layers: RidgeLayer[];
  height: number;
  width?: number;
}

/** Mountain layers, back to front, for use inside an svg of the same size. */
export function RidgeLayers({ layers, height, width = WIDTH }: RidgesProps) {
  const id = useId();
  return layers.map(({ lit, shade, fade, fadeAt = 1.1, ...shape }) => {
    const { silhouette, faces } = createRidge({ ...shape, width, height });
    const top = shape.base - shape.peak;
    const gradient = { x1: 0, y1: top, x2: 0, y2: height, gradientUnits: 'userSpaceOnUse' } as const;
    return (
      <g key={shape.seed}>
        <linearGradient id={`${id}-${shape.seed}-lit`} {...gradient}>
          <stop stopColor={lit} />
          <stop offset="1" stopColor={fade} />
        </linearGradient>
        <linearGradient id={`${id}-${shape.seed}-shade`} {...gradient}>
          <stop stopColor={shade} />
          <stop offset={(fadeAt * shape.peak) / (height - top)} stopColor={shade} stopOpacity="0" />
        </linearGradient>
        <path d={silhouette} fill={`url(#${id}-${shape.seed}-lit)`} />
        <path d={faces} fill={`url(#${id}-${shape.seed}-shade)`} />
      </g>
    );
  });
}

/**
 * Full-width mountain scenery, anchored to the bottom of its positioned parent. Decorative.
 * It scales with the width so peaks are never cropped; give it a `min-h-*` for narrow screens.
 */
export default function Ridges({ className, ...props }: RidgesProps & { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${props.width ?? WIDTH} ${props.height}`}
      preserveAspectRatio="xMidYMax slice"
      style={{ aspectRatio: `${props.width ?? WIDTH} / ${props.height}` }}
      className={cn('pointer-events-none absolute -bottom-0.5 left-0 w-full', className)}
    >
      <RidgeLayers {...props} />
    </svg>
  );
}
