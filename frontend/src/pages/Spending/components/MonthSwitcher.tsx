import { ChevronLeft, ChevronRight } from 'lucide-react';
import IconButton from '@/components/ui/IconButton';
import type { Month } from '@/utils/spending';

interface MonthSwitcherProps {
  months: Month[];
  index: number;
  onChange: (index: number) => void;
}

export default function MonthSwitcher({ months, index, onChange }: MonthSwitcherProps) {
  const { month, year } = months[index];
  return (
    <div data-tone="paper" className="shadow-card flex items-center gap-1 rounded-[14px] p-1 max-sm:w-full">
      <IconButton
        icon={ChevronLeft}
        label="Tháng trước"
        className="disabled:pointer-events-none disabled:opacity-30"
        disabled={index === 0}
        onClick={() => onChange(index - 1)}
      />
      <p aria-live="polite" className="text-ink min-w-34 flex-1 text-center font-semibold tabular-nums">
        Tháng {month}/{year}
      </p>
      <IconButton
        icon={ChevronRight}
        label="Tháng sau"
        className="disabled:pointer-events-none disabled:opacity-30"
        disabled={index === months.length - 1}
        onClick={() => onChange(index + 1)}
      />
    </div>
  );
}
