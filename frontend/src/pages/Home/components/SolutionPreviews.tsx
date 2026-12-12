import type { ReactNode } from 'react';
import Meter from '@/components/ui/Meter';
import { SAMPLE_DEBTS, SAMPLE_INCOME } from '@/constants/sampleFinance';
import { simulateRepayment } from '@/utils/finance';
import { formatMillions, formatPercent } from '@/utils/format';

const MONTHLY_REPAYMENT = SAMPLE_DEBTS.reduce((sum, debt) => sum + debt.minPayment, 0);

function PreviewFrame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-4">
        <h3>{title}</h3>
        <span className="text-[0.8125rem]">Dữ liệu minh hoạ</span>
      </div>
      {children}
    </>
  );
}

interface BarRow {
  label: string;
  percent: number;
  value: string;
}

function BarList({ rows }: { rows: BarRow[] }) {
  const highest = Math.max(...rows.map((row) => row.percent));
  return (
    <ul className="space-y-4 text-sm">
      {rows.map(({ label, percent, value }) => (
        <li key={label}>
          <div className="mb-1.5 flex justify-between gap-4">
            <span>{label}</span>
            <span className="text-ink font-medium tabular-nums">{value}</span>
          </div>
          <Meter percent={(percent / highest) * 100} />
        </li>
      ))}
    </ul>
  );
}

export function DebtPreview() {
  const debtToIncome = (MONTHLY_REPAYMENT / SAMPLE_INCOME) * 100;
  return (
    <PreviewFrame title="Các khoản nợ đang theo dõi">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-line border-b">
            <th className="py-2 font-normal">Khoản nợ</th>
            <th className="py-2 text-right font-normal">Dư nợ</th>
            <th className="py-2 text-right font-normal">Lãi/năm</th>
            <th className="hidden py-2 text-right font-normal sm:table-cell">Đến hạn</th>
          </tr>
        </thead>
        <tbody className="text-ink tabular-nums">
          {SAMPLE_DEBTS.map((debt) => (
            <tr key={debt.name} className="border-line border-b">
              <th scope="row" className="py-3.5 font-medium">
                {debt.name}
              </th>
              <td className="py-3.5 text-right">{formatMillions(debt.balance)}</td>
              <td className="py-3.5 text-right">{formatPercent(debt.annualRate)}</td>
              <td className="hidden py-3.5 text-right sm:table-cell">Ngày {debt.dueDay}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-6 flex justify-between gap-4 text-sm">
        <span>Trả nợ trên thu nhập</span>
        <span className="text-ink font-medium tabular-nums">{formatPercent(debtToIncome)}</span>
      </div>
      <Meter percent={debtToIncome} className="mt-2" />
      <p className="mt-2 text-[0.8125rem]">Dưới ngưỡng cảnh báo 35%</p>
    </PreviewFrame>
  );
}

const SPENDING = [
  { label: 'Nhà ở', amount: 4_500_000 },
  { label: 'Trả nợ', amount: MONTHLY_REPAYMENT },
  { label: 'Ăn uống', amount: 3_600_000 },
  { label: 'Đi lại', amount: 1_200_000 },
  { label: 'Khác', amount: 1_400_000 },
];

export function SpendingPreview() {
  const spent = SPENDING.reduce((sum, { amount }) => sum + amount, 0);
  return (
    <PreviewFrame title="Chi tiêu tháng này">
      <BarList
        rows={SPENDING.map(({ label, amount }) => ({ label, percent: amount, value: formatMillions(amount) }))}
      />
      <p className="border-line mt-5 flex justify-between gap-4 border-t pt-4 text-sm">
        <span>Còn lại từ thu nhập {formatMillions(SAMPLE_INCOME)}</span>
        <span className="text-ink font-medium tabular-nums">{formatMillions(SAMPLE_INCOME - spent)}</span>
      </p>
    </PreviewFrame>
  );
}

const ALLOCATION = [
  { label: 'Tiết kiệm', percent: 35 },
  { label: 'Trái phiếu', percent: 25 },
  { label: 'Cổ phiếu', percent: 20 },
  { label: 'Vàng', percent: 15 },
  { label: 'Tiền số', percent: 5 },
];

export function AllocationPreview() {
  return (
    <PreviewFrame title="Tỷ trọng tham khảo, khẩu vị thận trọng">
      <BarList rows={ALLOCATION.map((row) => ({ ...row, value: formatPercent(row.percent) }))} />
    </PreviewFrame>
  );
}

const ADVISOR_EXTRA = 1_000_000;

export function AdvisorPreview() {
  const current = simulateRepayment(SAMPLE_DEBTS, 0, 'minimum');
  const faster = simulateRepayment(SAMPLE_DEBTS, ADVISOR_EXTRA, 'avalanche');
  return (
    <PreviewFrame title="Hỏi trợ lý">
      <div className="space-y-4 text-sm">
        <p className="bg-accent-soft text-ink rounded-panel ml-auto w-fit max-w-[85%] px-4 py-3">
          Nếu mỗi tháng trả thêm {formatMillions(ADVISOR_EXTRA)} thì bao giờ tôi hết nợ?
        </p>
        <div className="border-line rounded-panel max-w-[92%] border px-4 py-3">
          <p>
            Bạn sẽ hết nợ sau <strong className="text-ink font-semibold">{faster.months} tháng</strong>, sớm hơn{' '}
            {current.months - faster.months} tháng so với chỉ trả tối thiểu, và tiết kiệm khoảng{' '}
            <strong className="text-ink font-semibold">
              {formatMillions(current.totalInterest - faster.totalInterest)}
            </strong>{' '}
            tiền lãi nếu ưu tiên {SAMPLE_DEBTS[0].name.toLowerCase()} trước.
          </p>
          <p className="border-line mt-3 border-t pt-3 text-[0.8125rem]">Kế hoạch này chỉ được lưu khi bạn xác nhận.</p>
        </div>
      </div>
    </PreviewFrame>
  );
}
