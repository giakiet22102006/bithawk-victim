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
    <div
      role="group"
      aria-label={label}
      className="border-line rounded-control grid auto-cols-fr grid-flow-col gap-1 border p-1"
    >
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={option.id === value}
          onClick={() => onChange(option.id)}
          className={cn(
            'min-h-11 cursor-pointer rounded-[2px] px-1 text-sm font-medium transition-colors duration-200',
            option.id === value ? 'bg-action text-on-action' : 'hover:text-ink',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
