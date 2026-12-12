import Card from '@/components/ui/Card';
import { getSentimentBand } from '@/utils/investment';

/** From fear to greed, one colour per band. */
const ZONES = [
  [0, 20, '#24479f'],
  [20, 40, '#4a74d8'],
  [40, 59, '#a4baf0'],
  [59, 74, '#f5c87d'],
  [74, 100, '#e0892a'],
] as const;

const point = (score: number) => {
  const angle = Math.PI * (1 - score / 100);
  return `${120 + 96 * Math.cos(angle)} ${120 - 96 * Math.sin(angle)}`;
};

export default function MarketMood({ score }: { score: number }) {
  const { label, advice } = getSentimentBand(score);
  return (
    <Card aria-labelledby="mood-title" className="animate-enter-rise [animation-delay:360ms]">
      <h2 id="mood-title" className="type-display text-xl leading-tight">
        Tâm lý thị trường
      </h2>
      <p className="mt-0.5 text-sm">Chỉ số sợ hãi và tham lam, từ 0 đến 100</p>
      <svg aria-hidden viewBox="0 0 240 136" className="mx-auto mt-3.5 block w-full max-w-70 overflow-visible">
        {ZONES.map(([from, to, color]) => (
          <path
            key={from}
            d={`M${point(from + 0.8)}A96 96 0 0 1 ${point(to - 0.8)}`}
            fill="none"
            stroke={color}
            strokeWidth="18"
          />
        ))}
        {/* The needle swings in from empty. */}
        <g
          style={{ rotate: `${(score / 100) * 180 - 90}deg`, transformOrigin: '120px 120px' }}
          className="animate-swing"
        >
          <path d="M116 120 120 40 124 120Z" className="fill-night" />
        </g>
        <circle cx="120" cy="120" r="9" className="fill-night" />
        <circle cx="120" cy="120" r="3.5" fill="#fff" />
        <text x="14" y="136" fontSize="11" fill="#6b789f">
          Sợ hãi
        </text>
        <text x="226" y="136" fontSize="11" fill="#6b789f" textAnchor="end">
          Tham lam
        </text>
      </svg>
      <p className="mt-1.5 text-center">
        <span className="type-display text-ink block text-[2rem] leading-tight tabular-nums">{score}</span>
        {label}
      </p>
      <p className="bg-ice mt-3.5 rounded-[14px] px-3.5 py-3 text-[0.9063rem] leading-normal">{advice}</p>
    </Card>
  );
}
