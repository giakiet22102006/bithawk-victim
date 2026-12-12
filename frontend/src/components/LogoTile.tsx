import { cn } from '@/lib/utils';
import Hawk from './Hawk';

/** Size it with a text size: the tile is 2em wide. */
export default function LogoTile({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid size-[2em] shrink-0 place-items-center rounded-[0.55em] bg-linear-160 from-[#4a74e8] to-[#2245b2] shadow-[inset_0_1px_0_rgb(255_255_255/0.3)]',
        className,
      )}
    >
      <Hawk shade="light" className="w-[1.45em]" />
    </span>
  );
}
