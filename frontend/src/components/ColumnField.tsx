import InView from './ui/InView';

export interface Column {
  /** Solid lower part, 0-1 of the field height. */
  base: number;
  /** Interest and fees stacked on top, 0-1 of the field height. */
  cost?: number;
}

interface ColumnFieldProps {
  columns: Column[];
  baseClassName: string;
  className?: string;
}

/** The site's signature motif: one column per month of a debt. Decorative, so describe the data in text nearby. */
export default function ColumnField({ columns, baseClassName, className }: ColumnFieldProps) {
  return (
    <InView aria-hidden threshold={0.3} className={className}>
      <div className="wipe-x flex h-full gap-px sm:gap-[3px]">
        {columns.map(({ base, cost = 0 }, index) => (
          <div
            key={index}
            className="relative flex-1 *:absolute *:inset-0 *:origin-bottom *:transition-transform *:duration-200"
          >
            {cost > 0 && <div className="bg-cost" style={{ transform: `scaleY(${base + cost})` }} />}
            <div className={baseClassName} style={{ transform: `scaleY(${base})` }} />
          </div>
        ))}
      </div>
    </InView>
  );
}
