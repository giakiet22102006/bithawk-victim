import Hawk from '@/components/Hawk';
import { RidgeLayers } from '@/components/Ridges';
import { useCountUp } from '@/hooks/useCountUp';
import { useIntro } from '@/hooks/useIntro';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { Mountain } from './Mountain';
import { getTrailPoint, TRAIL_PATH } from './trailRoute';

const RANGE = { width: 2900, height: 860 };

/** The start of the trail lies behind the front ridge, so keep the marker where it can be seen. */
const MIN_POSITION = 0.12;
/** Leave the flag visible until every debt is cleared. */
const MAX_POSITION = 0.95;
/** Where a newcomer without debts waits. */
const START_POSITION = 0.3;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

interface JourneySceneProps {
  /** Share of all debts paid back, 0-1. Null before the first debt is added. */
  progress: number | null;
}

/** The user's way to being debt-free: the hawk moves up the trail with every payment. Decorative. */
export default function JourneyScene({ progress }: JourneySceneProps) {
  const isWide = useMediaQuery('(min-width: 54rem)');
  const isDone = progress !== null && progress >= 1;
  const position =
    progress === null ? START_POSITION : isDone ? 1 : Math.min(MAX_POSITION, Math.max(MIN_POSITION, progress));
  /* The climb: up the trail on arrival, then onwards with every payment. */
  const { isCovered } = useIntro();
  const reached = useCountUp(position, {
    from: progress === null ? position : MIN_POSITION,
    delay: 500,
    duration: 1700,
    updateDuration: 1000,
    isWaiting: isCovered,
    ease: easeInOut,
  });
  const [x, y] = getTrailPoint(reached);

  return (
    <svg
      aria-hidden
      viewBox={isWide ? '-870 -20 2650 880' : '300 -10 1180 870'}
      preserveAspectRatio="xMidYMax slice"
      className="animate-enter-rise pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-72 w-full [animation-delay:120ms] min-[54rem]:h-full"
    >
      <radialGradient id="journey-glow">
        <stop stopColor="#fff" stopOpacity=".95" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      <circle cx="1010" cy="330" r="420" fill="url(#journey-glow)" />
      <g transform="translate(-1000)">
        <g opacity=".75">
          <RidgeLayers
            {...RANGE}
            layers={[
              {
                seed: 88,
                base: 640,
                peak: 300,
                gap: 250,
                lit: '#b4c9f8',
                shade: '#94b0ef',
                fade: '#e6eefd',
                fadeAt: 0.62,
              },
            ]}
          />
        </g>
        <RidgeLayers
          {...RANGE}
          layers={[
            {
              seed: 31,
              base: 780,
              peak: 230,
              gap: 300,
              lit: '#86a6f0',
              shade: '#668be3',
              fade: '#b9cdf8',
              fadeAt: 0.62,
            },
          ]}
        />
      </g>
      <Mountain />

      <path d={TRAIL_PATH} fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" strokeDasharray="1 24" />
      {progress !== null && (
        <path
          d={TRAIL_PATH}
          pathLength={1}
          fill="none"
          stroke="#f0a43a"
          strokeWidth="15"
          strokeLinecap="round"
          strokeDasharray="1"
          strokeDashoffset={1 - reached}
        />
      )}
      <g transform="translate(1008 140)">
        <g className="animate-enter-pop [animation-delay:1900ms]">
          <path d="M0 0V-96" className="stroke-night" strokeWidth="7" strokeLinecap="round" />
          <path d="M0-98l66 20L0-54Z" className="fill-cost" />
        </g>
      </g>
      <g style={{ transform: `translate(${x}px, ${y}px)` }}>
        <circle r="21" fill="#fff" />
        <circle r="11" className="fill-cobalt" />
        <g className="animate-bob drop-shadow-[0_16px_14px_rgb(11_20_51/0.4)]">
          {/* At the summit the hawk lands beside the flag instead of on top of it. */}
          <Hawk shade="light" x={isDone ? -330 : -100} y={isDone ? -110 : -212} width="200" height="146" />
        </g>
      </g>
      <g transform="translate(-1000)">
        <RidgeLayers
          {...RANGE}
          layers={[{ seed: 17, base: 880, peak: 120, gap: 260, lit: '#ffffff', shade: '#dbe5fb', fade: '#ffffff' }]}
        />
      </g>
    </svg>
  );
}
