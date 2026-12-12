import { useState } from 'react';
import SegmentedControl from '@/components/ui/SegmentedControl';
import { ASSET_IDS, ASSETS, BASE_ALLOCATIONS, RISK_PROFILES } from '@/constants/investment';
import { cn } from '@/lib/utils';
import type { RiskProfile } from '@/types/investment';
import { formatPercent } from '@/utils/format';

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
        {ASSET_IDS.map((id) => {
          const { label, shortLabel, fill, text } = ASSETS[id];
          const weight = BASE_ALLOCATIONS[profile][id];
          const diameter = getDiameter(weight);
          const isSmall = diameter < 70;
          return (
            <div
              key={id}
              className={cn(
                'ease-glide flex flex-col-reverse items-center justify-center overflow-hidden rounded-full leading-tight whitespace-nowrap transition-all duration-600',
                isSmall ? 'text-[0.6875rem]' : 'text-xs',
                fill,
                text,
              )}
              style={{ width: diameter, height: diameter }}
            >
              <dt>{shortLabel ?? label}</dt>
              <dd className={cn('type-display', isSmall ? 'text-sm' : 'text-xl')}>{formatPercent(weight)}</dd>
            </div>
          );
        })}
      </dl>
    </>
  );
}
