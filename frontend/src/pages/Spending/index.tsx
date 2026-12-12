import { useEffect, useState } from 'react';
import { spendingRequest } from '@/api-requests/spending.requests';
import PageHeader from '@/components/app/PageHeader';
import Tag from '@/components/ui/Tag';
import { useUser } from '@/hooks/useAuth';
import { useDebts } from '@/hooks/useDebts';
import { useToday } from '@/hooks/useToday';
import type { UserDebt } from '@/types/debt';
import type { Transaction } from '@/types/spending';
import { getMonthItems } from '@/utils/debts';
import {
  filterTransactions,
  getBreakdown,
  getDebtPayments,
  getRecentMonths,
  getTotals,
  inMonth,
  NO_FILTERS,
  type SpendingFilters,
} from '@/utils/spending';
import { buildMockWallets, MOCK_SALARY } from '@/utils/spendingMock';
import CategoryBreakdown from './components/CategoryBreakdown';
import MoneyFlow from './components/MoneyFlow';
import MonthSwitcher from './components/MonthSwitcher';
import SixMonths from './components/SixMonths';
import TransactionList from './components/TransactionList';
import Wallets from './components/Wallets';

const DAYS_PER_PAGE = 6;

interface OverviewProps {
  transactions: Transaction[];
  debts: UserDebt[];
  extraPayment: number;
  salary: number;
  today: Date;
}

function Overview({ transactions, debts, extraPayment, salary, today }: OverviewProps) {
  const months = getRecentMonths(today);
  const current = months.length - 1;
  const [index, setIndex] = useState(current);
  const [filters, setFilters] = useState<SpendingFilters>(NO_FILTERS);
  const [visibleDays, setVisibleDays] = useState(DAYS_PER_PAGE);

  const all = [...transactions, ...getDebtPayments(debts)].filter(({ date }) => date >= `${months[0].key}-01`);
  const month = months[index];
  const items = inMonth(all, month);
  const totals = getTotals(items);
  const isCurrent = index === current;
  const stillDue = getMonthItems(debts, extraPayment, today)
    .filter(({ due }) => !due.isPaid)
    .reduce((sum, { amount }) => sum + amount, 0);
  const wallets = buildMockWallets(getTotals(inMonth(all, months[current])), salary);

  const filter = (changes: Partial<SpendingFilters>) => {
    setFilters({ ...filters, ...changes });
    setVisibleDays(DAYS_PER_PAGE);
  };
  const openMonth = (next: number) => {
    setIndex(next);
    setVisibleDays(DAYS_PER_PAGE);
  };

  return (
    <>
      <div className="animate-enter-rise [animation-delay:60ms]">
        <PageHeader
          title="Chi tiêu và ví"
          subtitle={
            <>
              Tiền vào, tiền ra và phần còn lại để trả nợ <Tag>Dữ liệu minh hoạ</Tag>
            </>
          }
          className="flex-wrap"
          action={<MonthSwitcher months={months} index={index} onChange={openMonth} />}
        />
      </div>

      <MoneyFlow
        month={month.month}
        income={totals.income}
        spent={totals.spent}
        debtPaid={totals.debt}
        stillDue={isCurrent ? stillDue : undefined}
        daysLeft={new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate() - today.getDate()}
      />
      <Wallets wallets={wallets} selected={filters.walletId} onSelect={(walletId) => filter({ walletId })} />

      <div className="mt-4.5 grid grid-cols-[minmax(0,1fr)] items-start gap-4.5 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <TransactionList
          items={filterTransactions(items, filters)}
          wallets={wallets}
          filters={filters}
          onFilter={filter}
          visibleDays={visibleDays}
          onShowMore={() => setVisibleDays(visibleDays + 8)}
          today={today}
        />
        <div className="grid min-w-0 gap-4.5">
          <CategoryBreakdown
            rows={getBreakdown(
              items,
              index > 0 ? inMonth(all, months[index - 1]) : [],
              isCurrent ? today.getDate() : 31,
            )}
            note={
              index === 0
                ? 'Tháng đầu tiên có dữ liệu'
                : isCurrent
                  ? `So với cùng ${today.getDate()} ngày đầu tháng ${months[index - 1].month}`
                  : `So với tháng ${months[index - 1].month}`
            }
            selected={filters.category}
            onSelect={(category) => filter(category ? { category, type: 'all' } : { category })}
          />
          <SixMonths
            months={months.map((item) => ({ ...item, ...getTotals(inMonth(all, item)) }))}
            selected={index}
            onSelect={openMonth}
          />
        </div>
      </div>
    </>
  );
}

export default function Spending() {
  const user = useUser();
  const debts = useDebts();
  const today = useToday();
  const [transactions, setTransactions] = useState<Transaction[]>();
  const salary = user?.monthlyIncome ?? MOCK_SALARY;

  useEffect(() => {
    let isCancelled = false;
    void spendingRequest(today, salary).then((found) => !isCancelled && setTransactions(found));
    return () => {
      isCancelled = true;
    };
  }, [today, salary]);

  if (!user || !debts || !transactions) return null;
  return (
    <Overview
      transactions={transactions}
      debts={debts}
      extraPayment={user.extraPayment}
      salary={salary}
      today={today}
    />
  );
}
