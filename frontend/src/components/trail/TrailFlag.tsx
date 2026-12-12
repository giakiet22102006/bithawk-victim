import { getTrailPoint } from './trailRoute';

interface TrailFlagProps {
  /** Where on the trail it stands, 0-1. */
  progress: number;
  title: string;
  label: string;
  /** Which side of the pole the label sits on. */
  side: 'left' | 'right';
  scale?: number;
  isSummit?: boolean;
  /** Where the label goes relative to the flag, instead of `side`. Null leaves the label out. */
  labelAt?: [x: number, y: number] | null;
  /** A short text on top of the pole, such as the place in a queue. */
  badge?: string;
  /** For the flag's entrance. */
  delay?: number;
}

/** SVG text cannot size its own box, so estimate from the label's length. */
const getLabelWidth = (label: string) => Math.max(128, label.length * 8.6 + 34);

function TrailFlag(props: TrailFlagProps) {
  const { progress, title, label, side, scale = 1, isSummit = false, labelAt, badge, delay } = props;
  const [x, y] = getTrailPoint(progress);
  const width = getLabelWidth(label);
  const spot = labelAt === undefined ? [side === 'left' ? -width - 16 : 38, isSummit ? -66 : -56] : labelAt;
  const badgeWidth = badge ? Math.max(28, badge.length * 8.5 + 16) : 0;

  return (
    <g
      className="ease-glide transition-transform duration-700"
      style={{ transform: `translate(${x}px, ${y}px) scale(${scale})` }}
    >
      <g
        className={delay === undefined ? undefined : 'animate-enter-pop'}
        style={delay === undefined ? undefined : { animationDelay: `${delay}ms` }}
      >
        <circle r="9" fill="#fff" />
        <circle r="4.5" className="fill-cobalt" />
        <path d={`M0 -6V${isSummit ? -64 : -50}`} className="stroke-night" strokeWidth="3" strokeLinecap="round" />
        <path d={isSummit ? 'M0 -64l38 11L0 -40Z' : 'M0 -50l26 8L0 -34Z'} className="fill-cost" />
        {badge && (
          <>
            <rect
              x={-badgeWidth / 2}
              y="-78"
              width={badgeWidth}
              height="28"
              rx="14"
              className="fill-night"
              stroke="#fff"
              strokeWidth="2"
            />
            <text y="-59" textAnchor="middle" fontSize="15" fontWeight="600" fill="#fff">
              {badge}
            </text>
          </>
        )}
        {spot && (
          <g transform={`translate(${spot[0]} ${spot[1]})`}>
            <rect
              width={width}
              height="54"
              rx="13"
              fill="#fff"
              className="drop-shadow-[0_8px_12px_rgb(17_35_90/0.28)]"
            />
            <text x="17" y="23" fontSize="13.5" fill="#47557f">
              {title}
            </text>
            <text x="17" y="42" fontSize="15.5" fontWeight="600" className="fill-night">
              {label}
            </text>
          </g>
        )}
      </g>
    </g>
  );
}

TrailFlag.getLabelWidth = getLabelWidth;

export default TrailFlag;
