import { useState } from 'react';
import Card from '@/components/ui/Card';
import SegmentedControl from '@/components/ui/SegmentedControl';
import { ASSET_IDS, ASSETS, HORIZONS, RISK_PROFILES } from '@/constants/investment';
import { cn } from '@/lib/utils';
import type { Allocation, AssetId, Horizon, RiskProfile } from '@/types/investment';
import { formatAmount, formatPercent } from '@/utils/format';

/** Bubble area follows the weight. */
const getDiameter = (weight: number) => Math.max(62, Math.sqrt(weight) * 27);
/** Smaller bubbles keep only their figure; the list beside them names them. */
const NAMED_FROM = 84;

const getRange = (id: AssetId) => {
  const { expected, bad, good } = ASSETS[id];
  return id === 'crypto'
    ? `Dao động rất mạnh, từ ${formatPercent(bad * 100)} đến +${formatPercent(good * 100)}`
    : `Sinh lời kỳ vọng ${formatPercent(expected * 100)} mỗi năm`;
};

interface AllocationCardProps {
  allocation: Allocation;
  profile: RiskProfile;
  onProfileChange: (profile: RiskProfile) => void;
  horizon: Horizon;
  onHorizonChange: (horizon: Horizon) => void;
  monthly: number;
}

/** How to split the money: choose the risk and the time, and pick out a share by pointing at it. */
export default function AllocationCard(props: AllocationCardProps) {
  const { allocation, monthly } = props;
  const [pinned, setPinned] = useState<AssetId | null>(null);
  const [hovered, setHovered] = useState<AssetId | null>(null);
  const picked = hovered ?? pinned;
  const shown = ASSET_IDS.filter((id) => allocation[id] > 0);
  const pointing = (id: AssetId) => ({
    'aria-pressed': pinned === id,
    onClick: () => setPinned(pinned === id ? null : id),
    onPointerEnter: () => setHovered(id),
    onPointerLeave: () => setHovered(null),
    onFocus: () => setHovered(id),
    onBlur: () => setHovered(null),
  });

  return (
    <Card aria-labelledby="split-title" className="animate-enter-rise mt-4.5 [animation-delay:440ms]">
      <h2 id="split-title" className="type-display text-xl leading-tight">
        Gợi ý phân bổ
      </h2>
      <p className="mt-0.5 text-sm">Đã tính cả tâm lý thị trường hiện tại.</p>
      <div className="mt-4 flex flex-wrap gap-x-5.5 gap-y-3.5">
        <div className="w-full sm:w-80">
          <p className="text-ink mb-1.25 text-[0.8125rem] font-semibold">Khẩu vị rủi ro</p>
          <SegmentedControl
            label="Khẩu vị rủi ro"
            options={RISK_PROFILES}
            value={props.profile}
            onChange={props.onProfileChange}
          />
        </div>
        <div className="w-full sm:w-96">
          <p className="text-ink mb-1.25 text-[0.8125rem] font-semibold">Thời gian đầu tư</p>
          <SegmentedControl
            label="Thời gian đầu tư"
            options={HORIZONS}
            value={props.horizon}
            onChange={props.onHorizonChange}
          />
        </div>
      </div>

      <div className="mt-5 grid items-center gap-x-10 gap-y-5.5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="flex min-h-75 flex-wrap content-center items-center justify-center gap-2">
          {shown.map((id, index) => {
            const { label, fill, text } = ASSETS[id];
            const diameter = getDiameter(allocation[id]);
            return (
              <button
                key={id}
                type="button"
                aria-label={`${label} ${formatPercent(allocation[id])}`}
                {...pointing(id)}
                className={cn(
                  'animate-enter-pop flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-full text-[0.8125rem] leading-tight whitespace-nowrap transition-[width,height,scale,opacity] duration-500',
                  fill,
                  text,
                  picked === id && 'scale-108',
                  picked && picked !== id && 'opacity-45',
                )}
                style={{ width: diameter, height: diameter, animationDelay: `${450 + index * 90}ms` }}
              >
                {diameter >= NAMED_FROM && <span>{label}</span>}
                <span className={cn('type-display', diameter >= NAMED_FROM ? 'text-[1.4rem]' : 'text-base')}>
                  {formatPercent(allocation[id])}
                </span>
              </button>
            );
          })}
        </div>
        <ul className="divide-y divide-[#eef2fd]">
          {shown.map((id) => (
            <li key={id}>
              <button
                type="button"
                {...pointing(id)}
                className={cn(
                  'hover:bg-ice flex w-full cursor-pointer items-center gap-3 rounded-[13px] px-2.5 py-3 text-left transition-colors',
                  picked === id && 'bg-ice',
                )}
              >
                <span aria-hidden className={cn('size-3.5 shrink-0 rounded-[5px]', ASSETS[id].fill)} />
                <span className="min-w-0 flex-1 leading-snug">
                  <span className="text-ink block font-semibold">{ASSETS[id].label}</span>
                  <span className="block text-[0.8125rem]">{getRange(id)}</span>
                </span>
                <span className="text-right leading-snug whitespace-nowrap tabular-nums">
                  <span className="text-ink block font-semibold">{formatPercent(allocation[id])}</span>
                  <span className="text-[0.8125rem]">{formatAmount((monthly * allocation[id]) / 100)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
