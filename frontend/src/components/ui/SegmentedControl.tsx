import { cn } from '@/lib/utils';

interface SegmentedControlProps<Id extends string> {
  /** Names the group for screen readers. */
  label: string;
  options: readonly { id: Id; label: string }[];
  value: Id;
  onChange: (id: Id) => void;
}

export default function SegmentedControl<Id extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentedControlProps<Id>) {
  return (
    <div role="group" aria-label={label} className="rounded-control bg-[#e6edfb] grid auto-cols-fr grid-flow-col p-1">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={option.id === value}
          onClick={() => onChange(option.id)}
          className={cn(
            'min-h-11 cursor-pointer rounded-[9px] px-1 text-sm font-semibold transition-colors duration-200',
            option.id === value ? 'text-cobalt bg-white shadow-[0_2px_8px_rgb(17_35_90/0.16)]' : 'hover:text-ink',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
