import { Search, X } from 'lucide-react';
import { Link } from 'react-router';
import Card from '@/components/ui/Card';
import IconChip from '@/components/ui/IconChip';
import SegmentedControl from '@/components/ui/SegmentedControl';
import { CATEGORY_NAMES } from '@/constants/spending';
import { PATHS } from '@/constants/site';
import { cn } from '@/lib/utils';
import type { Transaction, Wallet } from '@/types/spending';
import { formatDay, parseDate, toDateString } from '@/utils/date';
import { formatVnd } from '@/utils/format';
import { groupByDay, isIncome, NO_FILTERS, type SpendingFilters } from '@/utils/spending';
import { CATEGORY_ICONS } from './categoryIcons';

const TYPES = [
  { id: 'all', label: 'Tất cả' },
  { id: 'out', label: 'Chi' },
  { id: 'in', label: 'Thu' },
] as const;

const weekday = new Intl.DateTimeFormat('vi-VN', { weekday: 'long' });
const signed = (amount: number) => `${amount > 0 ? '+' : '−'}${formatVnd(Math.abs(amount))}`;

function Row({ item, walletName }: { item: Transaction; walletName?: string }) {
  const isIn = isIncome(item);
  const content = (
    <>
      <IconChip icon={CATEGORY_ICONS[item.category]} tone={isIn ? 'green' : item.debtId ? 'night' : 'sky'} />
      <span className="min-w-0 flex-1 leading-snug">
        <span className="text-ink block truncate font-semibold group-hover:underline">{item.note}</span>
        <span className="block text-[0.8125rem]">
          {CATEGORY_NAMES[item.category]}, {walletName}
        </span>
      </span>
      <span className={cn('text-ink font-semibold whitespace-nowrap tabular-nums', isIn && 'text-success')}>
        {signed(isIn ? item.amount : -item.amount)}
      </span>
    </>
  );
  const rowClass = 'flex items-center gap-3.25 py-2.75';
  /* A debt payment leads to its debt. */
  return item.debtId ? (
    <Link to={`${PATHS.debts}/${item.debtId}`} className={cn(rowClass, 'group')}>
      {content}
    </Link>
  ) : (
    <div className={rowClass}>{content}</div>
  );
}

interface TransactionListProps {
  /** Already filtered, newest first. */
  items: Transaction[];
  wallets: Wallet[];
  filters: SpendingFilters;
  onFilter: (changes: Partial<SpendingFilters>) => void;
  visibleDays: number;
  onShowMore: () => void;
  today: Date;
}

export default function TransactionList(props: TransactionListProps) {
  const { items, wallets, filters, onFilter, visibleDays, onShowMore, today } = props;
  const days = groupByDay(items);
  const walletName = (id: string) => wallets.find((wallet) => wallet.id === id)?.name;
  const tags = [
    filters.category && { label: CATEGORY_NAMES[filters.category], clear: { category: undefined } },
    filters.walletId && { label: walletName(filters.walletId), clear: { walletId: undefined } },
  ].filter((tag) => !!tag);

  return (
    <Card aria-labelledby="transactions-title" className="animate-enter-rise [animation-delay:320ms]">
      <h2 id="transactions-title" className="type-display text-xl leading-tight">
        Giao dịch
      </h2>
      <div className="mt-4 flex flex-wrap gap-2.5">
        <div className="min-w-44">
          <SegmentedControl
            label="Loại giao dịch"
            options={TYPES}
            value={filters.type}
            onChange={(type) => onFilter({ type })}
          />
        </div>
        <label className="border-field focus-within:border-cobalt focus-within:ring-cobalt/15 rounded-control flex min-h-13 min-w-42 flex-1 items-center gap-2.25 border px-3.25 focus-within:ring-4">
          <Search size={18} aria-hidden />
          <input
            value={filters.query}
            onChange={(event) => onFilter({ query: event.target.value })}
            placeholder="Tìm giao dịch"
            aria-label="Tìm giao dịch"
            className="text-ink placeholder:text-placeholder w-full min-w-0 bg-transparent outline-none"
          />
        </label>
      </div>
      {tags.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-2">
          {tags.map(({ label, clear }) => (
            <button
              key={label}
              type="button"
              aria-label={`Bỏ lọc ${label}`}
              onClick={() => onFilter(clear)}
              className="bg-sky inline-flex min-h-8.5 cursor-pointer items-center gap-1.5 rounded-[9px] pr-2.5 pl-3 text-sm font-semibold text-[#1d3d9d]"
            >
              {label}
              <X size={15} aria-hidden />
            </button>
          ))}
        </div>
      )}

      {days.length === 0 && (
        <div className="py-8.5 text-center">
          <p className="text-ink font-semibold">Không có giao dịch nào khớp</p>
          <p>Thử bỏ bớt bộ lọc hoặc đổi từ khoá.</p>
          <button
            type="button"
            onClick={() => onFilter(NO_FILTERS)}
            className="border-line text-ink hover:border-ink mt-3 min-h-11 cursor-pointer rounded-xl border px-5 font-semibold"
          >
            Bỏ lọc
          </button>
        </div>
      )}
      {days.slice(0, visibleDays).map(({ date, items: dayItems, net }) => (
        <section key={date} className="mt-4.5">
          <h3 className="border-line flex justify-between gap-2.5 border-b pb-1.5 text-[0.8125rem] font-semibold text-[#6b789f]">
            <span>
              {date === toDateString(today)
                ? 'Hôm nay'
                : `${weekday.format(parseDate(date))}, ${formatDay(parseDate(date))}`}
            </span>
            <span className="tabular-nums">{signed(net)}</span>
          </h3>
          <ul className="divide-y divide-[#eef2fd]">
            {dayItems.map((item, index) => (
              <li key={item.id} className="animate-enter-slide" style={{ animationDelay: `${index * 45}ms` }}>
                <Row item={item} walletName={walletName(item.walletId)} />
              </li>
            ))}
          </ul>
        </section>
      ))}
      {days.length > visibleDays && (
        <button
          type="button"
          onClick={onShowMore}
          className="border-line text-ink hover:border-ink mt-3 min-h-11 w-full cursor-pointer rounded-xl border font-semibold"
        >
          Xem thêm {days.length - visibleDays} ngày
        </button>
      )}
    </Card>
  );
}
