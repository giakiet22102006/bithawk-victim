import { Banknote, Landmark, Smartphone } from 'lucide-react';
import CountUp from '@/components/ui/CountUp';
import IconChip from '@/components/ui/IconChip';
import { cn } from '@/lib/utils';
import type { Wallet, WalletId } from '@/types/spending';
import { formatAmount } from '@/utils/format';

const ICONS = { bank: Landmark, cash: Banknote, momo: Smartphone };

interface WalletsProps {
  wallets: Wallet[];
  selected?: WalletId;
  onSelect: (id?: WalletId) => void;
}

/** Pressing a wallet shows only its transactions. */
export default function Wallets({ wallets, selected, onSelect }: WalletsProps) {
  return (
    <ul
      aria-label="Ví của bạn"
      className="mt-4.5 grid gap-4.5 max-sm:-mx-4 max-sm:flex max-sm:snap-x max-sm:snap-mandatory max-sm:gap-3 max-sm:overflow-x-auto max-sm:px-4 max-sm:py-1 sm:grid-cols-3"
    >
      {wallets.map((wallet, index) => (
        <li
          key={wallet.id}
          className="animate-enter-rise max-sm:shrink-0 max-sm:basis-[78%] max-sm:snap-start"
          style={{ animationDelay: `${180 + index * 80}ms` }}
        >
          <button
            type="button"
            data-tone="paper"
            aria-pressed={selected === wallet.id}
            onClick={() => onSelect(selected === wallet.id ? undefined : wallet.id)}
            className={cn(
              'shadow-card relative isolate block h-full w-full cursor-pointer overflow-hidden rounded-[20px] border-2 px-5 pt-4.5 pb-5 text-left transition-[translate,border-color] duration-200 hover:-translate-y-0.75',
              selected === wallet.id ? 'border-cobalt' : 'border-transparent',
            )}
          >
            <svg aria-hidden viewBox="0 0 150 62" className="absolute -right-1.5 -bottom-0.5 -z-10 w-37.5">
              <path fill="#e6eefd" d="M0 62 34 30 52 42 90 6 116 34 130 24 150 44V62Z" />
              <path fill="#d3e0fb" d="M90 6 116 34 130 24 150 44V62H104Z" />
            </svg>
            <span className="flex items-center gap-2.75">
              <IconChip icon={ICONS[wallet.id]} tone={wallet.id === 'bank' ? 'night' : 'sky'} size="ml" />
              <span className="min-w-0">
                <span className="text-ink block leading-snug font-semibold">{wallet.name}</span>
                <span className="block text-[0.8125rem] leading-snug">{wallet.note}</span>
              </span>
            </span>
            <span className="type-display text-ink mt-3.5 block text-[1.7rem] leading-tight whitespace-nowrap">
              <CountUp isEager value={wallet.balance} delay={180 + index * 80} format={formatAmount} />
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
