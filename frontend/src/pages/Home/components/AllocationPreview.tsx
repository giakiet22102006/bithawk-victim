import { useState } from 'react';
import SegmentedControl from '@/components/ui/SegmentedControl';
import { cn } from '@/lib/utils';
import { formatPercent } from '@/utils/format';

const RISK_PROFILES = [
  { id: 'low', label: 'Thận trọng' },
  { id: 'medium', label: 'Cân bằng' },
  { id: 'high', label: 'Mạo hiểm' },
] as const;

type RiskProfile = (typeof RISK_PROFILES)[number]['id'];

const ASSETS: { label: string; className: string; weights: Record<RiskProfile, number> }[] = [
  { label: 'Tiết kiệm', className: 'bg-cobalt text-white', weights: { low: 55, medium: 30, high: 10 } },
  { label: 'Vàng', className: 'bg-cost text-[#3a2300]', weights: { low: 25, medium: 20, high: 15 } },
  { label: 'Trái phiếu', className: 'bg-haze text-night', weights: { low: 15, medium: 15, high: 5 } },
  { label: 'Cổ phiếu', className: 'bg-night text-white', weights: { low: 5, medium: 30, high: 55 } },
  { label: 'Tiền số', className: 'bg-sky text-night', weights: { low: 0, medium: 5, high: 15 } },
];

/** Bubble area follows the weight, down to the smallest size that still fits its label. */
const getDiameter = (weight: number) => (weight === 0 ? 0 : Math.max(60, Math.sqrt(weight) * 22));

export default function AllocationPreview() {
  const [profile, setProfile] = useState<RiskProfile>('medium');
  return (
    <>
      <div className="mt-6">
        <SegmentedControl label="Khẩu vị rủi ro" options={RISK_PROFILES} value={profile} onChange={setProfile} />
      </div>
      <dl className="mt-4.5 flex min-h-75 flex-1 flex-wrap content-center items-center justify-center gap-1.5">
        {ASSETS.map(({ label, className, weights }) => {
          const diameter = getDiameter(weights[profile]);
          const isSmall = diameter < 70;
          return (
            <div
              key={label}
              className={cn(
                'ease-glide flex flex-col-reverse items-center justify-center overflow-hidden rounded-full leading-tight whitespace-nowrap transition-all duration-600',
                isSmall ? 'text-[0.6875rem]' : 'text-xs',
                className,
              )}
              style={{ width: diameter, height: diameter }}
            >
              <dt>{label}</dt>
              <dd className={cn('type-display', isSmall ? 'text-sm' : 'text-xl')}>{formatPercent(weights[profile])}</dd>
            </div>
          );
        })}
      </dl>
    </>
  );
}
