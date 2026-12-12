import { Info } from 'lucide-react';
import { useState, type PointerEvent } from 'react';
import Card from '@/components/ui/Card';
import SegmentedControl from '@/components/ui/SegmentedControl';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { formatAmount } from '@/utils/format';
import { getProjection, type PortfolioRates } from '@/utils/investment';
import { formatWealth } from '../money';

const YEARS = [
  { id: '1', label: '1 năm' },
  { id: '3', label: '3 năm' },
  { id: '5', label: '5 năm' },
  { id: '10', label: '10 năm' },
] as const;

const SERIES = [
  { key: 'good', name: 'Thị trường tốt', color: '#1f9d68', width: 2.4 },
  { key: 'expected', name: 'Kỳ vọng', color: '#2c54cf', width: 3.6 },
  { key: 'bad', name: 'Thị trường xấu', color: '#b3261e', width: 2.4 },
  { key: 'paidIn', name: 'Tiền bạn bỏ vào', color: '#8ea3d6', width: 2.4 },
] as const;

const HEIGHT = 230;
const BASE = 205;
const GRID_STEPS = [1e6, 2e6, 5e6, 1e7, 2e7, 5e7, 1e8, 2e8, 5e8, 1e9, 2e9];

const getAge = (month: number) =>
  month === 0
    ? 'Hôm nay'
    : `Sau ${[Math.floor(month / 12) && `${Math.floor(month / 12)} năm`, month % 12 && `${month % 12} tháng`].filter(Boolean).join(' ')}`;

/** What paying in every month might grow into. */
export default function Projection({ monthly, rates }: { monthly: number; rates: PortfolioRates }) {
  const [years, setYears] = useState<(typeof YEARS)[number]['id']>('5');
  const [hovered, setHovered] = useState<number | null>(null);
  const isPhone = useMediaQuery('(max-width: 44rem)');
  const width = isPhone ? 360 : 760;
  const count = Number(years);
  const data = getProjection(monthly, rates, count);
  const end = data[data.length - 1];
  const top = Math.max(end.good, end.paidIn) * 1.05;
  const step = GRID_STEPS.find((size) => top / size <= 5) ?? GRID_STEPS[GRID_STEPS.length - 1];
  const grid = Array.from({ length: Math.floor(top / step) }, (_, index) => (index + 1) * step);

  const toX = (month: number) => (month / end.month) * width;
  const toY = (value: number) => BASE - (value / top) * 190;
  const line = (key: (typeof SERIES)[number]['key']) =>
    `M${data.map((point) => `${toX(point.month).toFixed(1)} ${toY(point[key]).toFixed(1)}`).join('L')}`;
  const spread = `${line('good')}L${data
    .toReversed()
    .map((point) => `${toX(point.month).toFixed(1)} ${toY(point.bad).toFixed(1)}`)
    .join('L')}Z`;
  /* One label a year, thinned out so they never collide. */
  const every = count > (isPhone ? 4 : 6) ? (isPhone ? 5 : 2) : 1;

  const onPointerMove = ({ clientX, currentTarget }: PointerEvent<HTMLDivElement>) => {
    const box = currentTarget.getBoundingClientRect();
    setHovered(Math.min(end.month, Math.max(0, Math.round(((clientX - box.left) / box.width) * end.month))));
  };
  const active = hovered === null ? undefined : data[Math.min(hovered, end.month)];

  return (
    <Card aria-labelledby="growth-title" className="animate-enter-rise mt-4.5 [animation-delay:520ms]">
      <div className="flex flex-wrap items-end justify-between gap-3.5">
        <div>
          <h2 id="growth-title" className="type-display text-xl leading-tight">
            Nếu góp đều mỗi tháng
          </h2>
          <p className="mt-0.5 text-sm">{formatAmount(monthly)} mỗi tháng, chia theo gợi ý phía trên</p>
        </div>
        <div className="max-sm:w-full sm:w-72">
          <SegmentedControl label="Số năm" options={YEARS} value={years} onChange={setYears} />
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {SERIES.map(({ key, name, color }) => (
          <div key={key} className="text-sm leading-normal">
            <dt className="flex items-center gap-2">
              <span aria-hidden className="h-1 w-4 shrink-0 rounded-xs" style={{ background: color }} />
              {name}
            </dt>
            <dd className="text-ink mt-0.5 text-[1.15rem] font-semibold tabular-nums">{formatWealth(end[key])}</dd>
          </div>
        ))}
      </dl>

      <div
        className="relative mt-3.5 touch-pan-y"
        onPointerMove={onPointerMove}
        onPointerDown={onPointerMove}
        onPointerLeave={() => setHovered(null)}
      >
        <svg
          role="img"
          aria-label={`Sau ${years} năm: kỳ vọng ${formatWealth(end.expected)}, xấu ${formatWealth(end.bad)}, tốt ${formatWealth(end.good)}, tiền bỏ vào ${formatWealth(end.paidIn)}`}
          viewBox={`0 0 ${width} ${HEIGHT}`}
          className="block w-full overflow-visible"
          fill="none"
        >
          <path d={`M0 ${BASE}H${width}`} stroke="var(--color-line)" />
          {grid.map((value) => (
            <g key={value}>
              <path d={`M0 ${toY(value)}H${width}`} stroke="var(--color-line)" />
              <text x="0" y={toY(value) - 4} fontSize="12" fill="#6b789f">
                {value >= 1e9 ? `${(value / 1e9).toLocaleString('vi-VN')} tỷ` : `${value / 1e6} tr`}
              </text>
            </g>
          ))}
          <path d={spread} fill="var(--color-cobalt)" opacity=".07" />
          {SERIES.map(({ key, color, width: stroke }, index) =>
            key === 'paidIn' ? (
              <path
                key={key}
                d={line(key)}
                stroke={color}
                strokeWidth={stroke}
                strokeDasharray="2 7"
                strokeLinecap="round"
              />
            ) : (
              <path
                key={key}
                d={line(key)}
                pathLength={1}
                strokeDasharray="1"
                stroke={color}
                strokeWidth={stroke}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-enter-draw"
                style={{ animationDelay: `${600 + index * 120}ms` }}
              />
            ),
          )}
          {hovered !== null && (
            <path
              d={`M${toX(Math.min(hovered, end.month))} 10V${BASE}`}
              stroke="var(--color-night)"
              strokeOpacity=".35"
            />
          )}
          {Array.from({ length: count + 1 }, (_, year) => year)
            .filter((year) => year % every === 0)
            .map((year) => (
              <text
                key={year}
                x={toX(year * 12)}
                y={HEIGHT - 6}
                fontSize="12"
                fill="#6b789f"
                textAnchor={year === 0 ? 'start' : year === count ? 'end' : 'middle'}
              >
                {year === 0 ? 'Nay' : `${year} năm`}
              </text>
            ))}
        </svg>
        {active && (
          <div
            data-tone="night"
            className="pointer-events-none absolute -top-1 z-10 -translate-x-1/2 -translate-y-full rounded-[11px] px-3.25 py-2 text-sm leading-normal whitespace-nowrap tabular-nums"
            style={{ left: `${Math.min(82, Math.max(18, (active.month / end.month) * 100))}%` }}
          >
            <p className="text-ink font-semibold">{getAge(active.month)}</p>
            <p>Tốt {formatWealth(active.good)}</p>
            <p>Kỳ vọng {formatWealth(active.expected)}</p>
            <p>Xấu {formatWealth(active.bad)}</p>
            <p>Bỏ vào {formatWealth(active.paidIn)}</p>
          </div>
        )}
      </div>
      <p className="mt-4.5 flex gap-2.5 text-sm leading-normal">
        <Info size={18} aria-hidden className="text-cobalt mt-0.5 shrink-0" />
        Đây không phải lời khuyên đầu tư. Lợi nhuận kỳ vọng và các kịch bản chỉ là ước tính, không được bảo đảm, và bạn
        có thể lỗ.
      </p>
    </Card>
  );
}
