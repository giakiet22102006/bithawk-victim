import { RidgeLayers } from '@/components/Ridges';
import InView from '@/components/ui/InView';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { formatMonths } from '@/utils/format';
import { getTrailPoint, TRAIL_PATH } from './trailRoute';

const WIDTH = 1440;
const HEIGHT = 860;

interface PayoffTrailProps {
  months: number;
  payoffs: { name: string; month: number }[];
}

interface FlagProps {
  month: number;
  label: string;
  isSummit: boolean;
  /** Visible part of the scene and how much to enlarge flags in it. */
  view: { left: number; right: number; scale: number };
  progress: number;
}

function Flag({ month, label, isSummit, view, progress }: FlagProps) {
  const [x, y] = getTrailPoint(progress);
  const pole = isSummit ? -64 : -50;
  const width = Math.max(128, label.length * 8.6 + 34);

  /* Keep the label off the trail ahead, unless the scene's edge is in the way. */
  const fitsLeft = x - (width + 16) * view.scale > view.left;
  const fitsRight = x + (width + 38) * view.scale < view.right;
  const trailGoesRight = getTrailPoint(progress + 0.05)[0] > x;
  const onLeft = isSummit || (fitsLeft && (trailGoesRight || !fitsRight));

  return (
    <g
      className="ease-glide transition-transform duration-700"
      style={{ transform: `translate(${x}px, ${y}px) scale(${view.scale})` }}
    >
      <circle r="9" fill="#fff" />
      <circle r="4.5" className="fill-cobalt" />
      <path d={`M0 -6V${pole}`} className="stroke-night" strokeWidth="3" strokeLinecap="round" />
      <path d={isSummit ? 'M0 -64l38 11L0 -40Z' : 'M0 -50l26 8L0 -34Z'} className="fill-cost" />
      <g transform={`translate(${onLeft ? -width - 16 : 38} ${isSummit ? -66 : -56})`}>
        <rect width={width} height="54" rx="13" fill="#fff" className="drop-shadow-[0_8px_12px_rgb(17_35_90/0.28)]" />
        <text x="17" y="23" fontSize="13.5" className="fill-body">
          Tháng {month}
        </text>
        <text x="17" y="42" fontSize="15.5" fontWeight="600" className="fill-ink">
          {label}
        </text>
      </g>
    </g>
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
          <linearGradient id="trail-lit" x2="0" y2="1">
            <stop stopColor="#7fa1ef" />
            <stop offset=".5" stopColor="#4a74d8" />
            <stop offset="1" stopColor="#2c54cf" />
          </linearGradient>
          <linearGradient id="trail-shade" x2="0" y2="1">
            <stop stopColor="#4069d3" />
            <stop offset="1" stopColor="#1f42a8" />
          </linearGradient>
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

        {/* The mountain: lit face, shaded face, snow on both, and a lighter slab for depth. */}
        <path
          fill="url(#trail-lit)"
          d="M330 860 418 772 470 742 548 640 596 618 668 520 716 500 786 388 832 362 902 252 944 226 1010 128 1060 196 1104 222 1158 318 1214 352 1274 452 1330 486 1440 620V860Z"
        />
        <path
          fill="url(#trail-shade)"
          d="M1010 128 1060 196 1104 222 1158 318 1214 352 1274 452 1330 486 1440 620V860H1130L1080 742 1124 650 1046 548 1092 458 1014 372 1050 280 996 214Z"
        />
        <path
          fill="#fff"
          d="M1010 128 944 226 902 252 880 286 924 272 942 304 976 262 1000 306 1022 262 1050 280 1072 254 1098 292 1126 262 1104 222 1060 196Z"
        />
        <path fill="#cfdcfa" d="M1010 128 1060 196 1104 222 1126 262 1098 292 1072 254 1050 280 1022 262 996 214Z" />
        <path
          fill="#8fadf2"
          opacity=".45"
          d="M716 500 786 388 832 362 800 470 846 560 780 660 826 760 740 860H600L660 730 622 640Z"
        />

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
          <Flag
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
