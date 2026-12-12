import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import PageHeader from '@/components/app/PageHeader';
import AddDebtButton from '@/components/debts/AddDebtButton';
import Card from '@/components/ui/Card';
import SegmentedControl from '@/components/ui/SegmentedControl';
import { PATHS } from '@/constants/site';
import { useUser } from '@/hooks/useAuth';
import { useDebts } from '@/hooks/useDebts';
import { useToday } from '@/hooks/useToday';
import { cn } from '@/lib/utils';
import type { UserDebt } from '@/types/debt';
import {
  getCostliestDebt,
  getDue,
  getPlannedPayment,
  getPriorityDebt,
  getTotalBalance,
  isCleared,
} from '@/utils/debts';
import { calcDebtRates } from '@/utils/finance';
import { formatAmount } from '@/utils/format';
import DebtCard from './components/DebtCard';
import DebtDetail from './components/DebtDetail';

const SORTS = [
  { id: 'rate', label: 'Lãi cao nhất' },
  { id: 'due', label: 'Sắp đến hạn' },
  { id: 'balance', label: 'Dư nợ lớn nhất' },
] as const;

type SortId = (typeof SORTS)[number]['id'];

const SORT_VALUES: Record<SortId, (debt: UserDebt, today: Date) => number> = {
  rate: (debt) => -calcDebtRates(debt).decliningBalanceAnnualRate,
  due: (debt, today) => getDue(debt, today).daysLeft,
  balance: (debt) => -debt.balance,
};

/** List and detail side by side on wide screens. Below that, /debts is the list and /debts/:id the detail. */
export default function Debts() {
  const debts = useDebts() ?? [];
  const user = useUser();
  const { id } = useParams();
  const navigate = useNavigate();
  const [sort, setSort] = useState<SortId>('rate');

  const today = useToday();
  const getValue = SORT_VALUES[sort];
  const sorted = debts.toSorted(
    (a, b) => Number(isCleared(a)) - Number(isCleared(b)) || getValue(a, today) - getValue(b, today),
  );
  const selected = id ? debts.find((debt) => debt.id === id) : sorted[0];
  if (id && !selected) return <Navigate to={PATHS.debts} replace />;

  const priority = getPriorityDebt(debts);
  const costliest = getCostliestDebt(debts.filter((debt) => !isCleared(debt)));
  const openDebt = (debt: UserDebt) => navigate(`${PATHS.debts}/${debt.id}`);

  return (
    <>
      <div className={cn(id && 'max-xl:hidden')}>
        <PageHeader
          title="Khoản nợ"
          subtitle={
            debts.length
              ? `${debts.length} khoản, tổng ${formatAmount(getTotalBalance(debts))}`
              : 'Chưa có khoản nợ nào'
          }
          action={<AddDebtButton isCompact onSaved={openDebt} className="shrink-0" />}
        />
      </div>
      {selected ? (
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5.5 xl:grid-cols-[minmax(0,1fr)_28.5rem]">
          <div className={cn(id && 'max-xl:hidden')}>
            <div className="max-w-[27rem]">
              <SegmentedControl label="Sắp xếp" options={SORTS} value={sort} onChange={setSort} />
            </div>
            <ul className="mt-4 space-y-3.5">
              {sorted.map((debt) => (
                <li key={debt.id}>
                  <DebtCard
                    debt={debt}
                    isSelected={debt === selected}
                    isPriority={debts.length > 1 && debt === priority}
                    isCostliest={debts.length > 1 && debt === costliest}
                  />
                </li>
              ))}
            </ul>
          </div>
          <div className={cn(!id && 'max-xl:hidden')}>
            <DebtDetail
              key={selected.id}
              debt={selected}
              plannedAmount={getPlannedPayment(selected, debts, user?.extraPayment ?? 0).amount}
            />
          </div>
        </div>
      ) : (
        <Card className="max-w-2xl">
          <h2 className="type-display text-xl">Thêm khoản nợ đầu tiên của bạn</h2>
          <p className="mt-2 mb-5">Bạn cần hợp đồng vay hoặc sao kê gần nhất. Mỗi khoản mất khoảng một phút.</p>
          <AddDebtButton onSaved={openDebt} />
        </Card>
      )}
    </>
  );
}
