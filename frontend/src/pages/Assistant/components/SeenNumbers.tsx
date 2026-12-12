import { Gauge, ShieldCheck } from 'lucide-react';
import HeaderMenu from '@/components/app/HeaderMenu';
import type { TopicId } from '@/types/chat';
import type { UserDebt } from '@/types/debt';
import { formatDay, formatMonth } from '@/utils/date';
import {
  getMonthItems,
  getPlans,
  getPriorityDebt,
  getTotalBalance,
  isCleared,
  neverEnds,
  toPlanDebt,
} from '@/utils/debts';
import { formatAmount, formatPercent } from '@/utils/format';

interface SeenNumbersProps {
  debts: UserDebt[];
  extraPayment: number;
  monthlyIncome: number | null;
  today: Date;
  onAsk: (topic: TopicId) => void;
}

/** The figures the assistant works from, out of the way until asked for. */
export default function SeenNumbers({ debts, extraPayment, monthlyIncome, today, onAsk }: SeenNumbersProps) {
  const open = debts.filter((debt) => !isCleared(debt));
  const priority = getPriorityDebt(open);
  const { plan } = getPlans(debts, extraPayment);
  const next = getMonthItems(debts, extraPayment, today).find(({ due }) => !due.isPaid);
  const rows: [TopicId, string, string][] = priority
    ? [
        ['cost', 'Tổng dư nợ', `${formatAmount(getTotalBalance(debts))}, ${open.length} khoản`],
        ['cost', 'Lãi cao nhất', `${priority.name}, ${formatPercent(toPlanDebt(priority).annualRate)}`],
        ['extra', 'Trả thêm mỗi tháng', formatAmount(extraPayment)],
        ['date', 'Hết nợ', neverEnds(plan) ? 'Chưa hết được' : `Tháng ${formatMonth(plan.months, today)}`],
        ['ratio', 'Thu nhập mỗi tháng', monthlyIncome ? formatAmount(monthlyIncome) : 'Chưa nhập'],
        ...(next
          ? [['due', 'Kỳ gần nhất', `${next.debt.name}, ${formatDay(next.due.date)}`] as [TopicId, string, string]]
          : []),
      ]
    : [];

  return (
    <HeaderMenu
      label="Số liệu trợ lý đang xem"
      className="border-line text-ink hover:border-cobalt flex min-h-9.5 items-center gap-2 rounded-[11px] border px-2.5 text-sm font-semibold whitespace-nowrap sm:px-3.25"
      trigger={
        <>
          <Gauge size={18} strokeWidth={1.75} aria-hidden className="text-cobalt" />
          <span className="max-sm:hidden lg:max-xl:hidden">Số liệu đang xem</span>
        </>
      }
    >
      <h2 className="type-display px-1.5 pt-1.5 text-base">Trợ lý đang xem</h2>
      {rows.length === 0 && <p className="px-1.5 py-2 text-sm">Không có khoản nợ nào đang mở.</p>}
      <ul className="mt-1">
        {rows.map(([topic, label, value]) => (
          <li key={label}>
            <button
              type="button"
              data-close
              onClick={() => onAsk(topic)}
              className="hover:bg-ice flex w-full cursor-pointer items-baseline justify-between gap-3.5 rounded-[10px] px-1.5 py-2.25 text-left text-sm"
            >
              <span>{label}</span>
              <span className="text-ink text-right font-semibold">{value}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-2 flex gap-2.25 border-t border-[#eef2fd] px-1.5 pt-2.75 pb-1 text-[0.8125rem] leading-normal">
        <ShieldCheck size={18} aria-hidden className="text-cobalt mt-px shrink-0" />
        Chỉ đọc số liệu bạn đã nhập. Muốn đổi gì, trợ lý phải được bạn xác nhận.
      </p>
    </HeaderMenu>
  );
}
