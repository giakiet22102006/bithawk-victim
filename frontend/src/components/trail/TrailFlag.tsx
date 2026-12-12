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
}

/** SVG text cannot size its own box, so estimate from the label's length. */
const getLabelWidth = (label: string) => Math.max(128, label.length * 8.6 + 34);

function TrailFlag({ progress, title, label, side, scale = 1, isSummit = false }: TrailFlagProps) {
  const [x, y] = getTrailPoint(progress);
  const width = getLabelWidth(label);

  return (
    <g
      className="ease-glide transition-transform duration-700"
      style={{ transform: `translate(${x}px, ${y}px) scale(${scale})` }}
    >
      <circle r="9" fill="#fff" />
      <circle r="4.5" className="fill-cobalt" />
      <path d={`M0 -6V${isSummit ? -64 : -50}`} className="stroke-night" strokeWidth="3" strokeLinecap="round" />
      <path d={isSummit ? 'M0 -64l38 11L0 -40Z' : 'M0 -50l26 8L0 -34Z'} className="fill-cost" />
      <g transform={`translate(${side === 'left' ? -width - 16 : 38} ${isSummit ? -66 : -56})`}>
        <rect width={width} height="54" rx="13" fill="#fff" className="drop-shadow-[0_8px_12px_rgb(17_35_90/0.28)]" />
        <text x="17" y="23" fontSize="13.5" fill="#47557f">
          {title}
        </text>
        <text x="17" y="42" fontSize="15.5" fontWeight="600" className="fill-night">
          {label}
        </text>
      </g>
    </g>
  );
}

TrailFlag.getLabelWidth = getLabelWidth;

export default TrailFlag;
