import { RidgeLayers } from '@/components/Ridges';
import { Mountain } from '@/components/trail/Mountain';
import TrailFlag from '@/components/trail/TrailFlag';
import { getTrailPoint, TRAIL_PATH } from '@/components/trail/trailRoute';
import InView from '@/components/ui/InView';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { formatMonths } from '@/utils/format';

const WIDTH = 1440;
const HEIGHT = 860;

interface PayoffTrailProps {
  months: number;
  payoffs: { name: string; month: number }[];
}

interface PayoffFlagProps {
  month: number;
  label: string;
  isSummit: boolean;
  /** Visible part of the scene and how much to enlarge flags in it. */
  view: { left: number; right: number; scale: number };
  progress: number;
}

function PayoffFlag({ month, label, isSummit, view, progress }: PayoffFlagProps) {
  const [x] = getTrailPoint(progress);
  const width = TrailFlag.getLabelWidth(label);

  /* Keep the label off the trail ahead, unless the scene's edge is in the way. */
  const fitsLeft = x - (width + 16) * view.scale > view.left;
  const fitsRight = x + (width + 38) * view.scale < view.right;
  const trailGoesRight = getTrailPoint(progress + 0.05)[0] > x;
  const onLeft = isSummit || (fitsLeft && (trailGoesRight || !fitsRight));

  return (
    <TrailFlag
      progress={progress}
      scale={view.scale}
      title={`Tháng ${month}`}
      label={label}
      side={onLeft ? 'left' : 'right'}
      isSummit={isSummit}
    />
  );
}

/** The plan as a climb: one flag per cleared debt, the summit on the day nothing is owed. */
export default function PayoffTrail({ months, payoffs }: PayoffTrailProps) {
  const isWide = useMediaQuery('(min-width: 80rem)');
  const isPhone = useMediaQuery('(max-width: 40rem)');

  const view = isWide
    ? { left: 590, right: WIDTH, scale: 1, box: `0 0 ${WIDTH} ${HEIGHT}` }
    : isPhone
      ? { left: 600, right: 1225, scale: 1.45, box: '590 20 640 840' }
      : { left: 310, right: WIDTH, scale: 1.25, box: '300 0 1140 860' };

  const stops = [...new Set(payoffs.map(({ month }) => month))].map((month) => {
    const names = payoffs.filter((payoff) => payoff.month === month).map(({ name }) => name.toLowerCase());
    const isSummit = month === months;
    return { month, isSummit, label: isSummit ? 'Hết nợ hoàn toàn' : `Hết ${names.join(', ')}` };
  });

  return (
    <InView threshold={0.25}>
      <svg
        role="img"
        aria-label={`Đường trả nợ dài ${formatMonths(months)}. ${stops
          .map(({ month, label }) => `Tháng ${month}: ${label}`)
          .join('. ')}.`}
        viewBox={view.box}
        preserveAspectRatio="xMaxYMax slice"
        className="block h-auto w-full xl:min-h-[53.75rem]"
      >
        <defs>
          <radialGradient id="trail-glow">
            <stop stopColor="#fff" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="1010" cy="330" r="330" fill="url(#trail-glow)" />
        <RidgeLayers
          width={WIDTH}
          height={HEIGHT}
          layers={[{ seed: 88, base: 600, peak: 330, gap: 210, lit: '#b9cdf8', shade: '#9db8f2', fade: '#eef3fe' }]}
        />

        <Mountain />
        <path d={TRAIL_PATH} fill="none" stroke="#fff" strokeWidth="13" strokeLinecap="round" />
        <path
          d={TRAIL_PATH}
          pathLength={1}
          fill="none"
          stroke="#f0a43a"
          strokeWidth="6"
          strokeLinecap="round"
          className="draw"
        />
        {stops.map((stop, index) => (
          <PayoffFlag
            key={stop.isSummit ? 'summit' : index}
            {...stop}
            view={view}
            /* Flags below the summit stop just short of it, so late payoffs never overlap it. */
            progress={stop.isSummit ? 1 : (stop.month / months) * 0.96}
          />
        ))}

        <RidgeLayers
          width={WIDTH}
          height={HEIGHT}
          layers={[{ seed: 17, base: 850, peak: 120, gap: 190, lit: '#ffffff', shade: '#dbe5fb', fade: '#ffffff' }]}
        />
      </svg>
    </InView>
  );
}
