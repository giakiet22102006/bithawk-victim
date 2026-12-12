import { ChartLine, Coins, PiggyBank } from 'lucide-react';
import Card from '@/components/ui/Card';
import CountUp from '@/components/ui/CountUp';
import { ASSETS } from '@/constants/investment';
import { cn } from '@/lib/utils';
import type { AssetId, Holding } from '@/types/investment';
import { formatAmount, formatPercent } from '@/utils/format';
import { formatSigned } from '../money';

const ICONS: Partial<Record<AssetId, typeof Coins>> = { savings: PiggyBank, gold: Coins };

const gainClass = (gain: number) => (gain >= 0 ? 'text-success font-semibold' : 'text-danger font-semibold');

export default function Holdings({ holdings }: { holdings: Holding[] }) {
  const paid = holdings.reduce((sum, holding) => sum + holding.paid, 0);
  const value = holdings.reduce((sum, holding) => sum + holding.value, 0);

  return (
    <Card aria-labelledby="holdings-title" className="animate-enter-rise [animation-delay:300ms]">
      <h2 id="holdings-title" className="type-display text-xl leading-tight">
        Danh mục của tôi
      </h2>
      <p className="mt-3 flex flex-wrap items-baseline gap-x-3">
        <span className="type-display text-ink text-[2.3rem] leading-tight">
          <CountUp isEager value={value} delay={300} format={formatAmount} />
        </span>
        <span className={cn(gainClass(value - paid), 'tabular-nums')}>
          {formatSigned(value - paid)} ({formatPercent(((value - paid) / paid) * 100)})
        </span>
      </p>
      <p className="text-sm">Vốn đã bỏ ra {formatAmount(paid)}</p>
      <ul className="mt-3.5">
        {holdings.map((holding) => {
          const Icon = ICONS[holding.asset] ?? ChartLine;
          const { fill, text } = ASSETS[holding.asset];
          return (
            <li key={holding.id} className="flex items-center gap-3.25 border-t border-[#eef2fd] py-3.25 last:pb-0">
              <span className={cn('grid size-10.5 shrink-0 place-items-center rounded-[13px]', fill, text)}>
                <Icon size={20} strokeWidth={1.75} aria-hidden />
              </span>
              <span className="min-w-0 flex-1 leading-snug">
                <span className="text-ink block font-semibold">{holding.name}</span>
                <span className="block text-[0.8125rem]">{holding.note}</span>
              </span>
              <span className="text-right leading-snug whitespace-nowrap tabular-nums">
                <span className="text-ink block font-semibold">{formatAmount(holding.value)}</span>
                <span className={cn('text-[0.8125rem]', gainClass(holding.value - holding.paid))}>
                  {formatSigned(holding.value - holding.paid)}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
