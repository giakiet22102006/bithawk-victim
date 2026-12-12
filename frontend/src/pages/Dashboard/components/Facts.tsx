import { useState, type ReactNode } from 'react';
import { useDebtActions } from '@/components/debts/useDebtActions';
import CountUp from '@/components/ui/CountUp';
import Dialog from '@/components/ui/Dialog';
import DialogForm from '@/components/ui/DialogForm';
import ProgressBar from '@/components/ui/ProgressBar';
import TextField from '@/components/ui/TextField';
import { SITE_NAME } from '@/constants/site';
import type { UserDebt } from '@/types/debt';
import { getCostliestDebt, getTotalBalance, getTotalInterest, getTotalMinimum, isCleared } from '@/utils/debts';
import { parseMillions, toMillionsText } from '@/utils/decimal';
import { formatAmount, formatPercent } from '@/utils/format';

/** Same line as on the landing page and in FinSight's own alerts. */
const WARNING_RATIO = 0.35;

function IncomeDialog({ income, onClose }: { income: number | null; onClose: () => void }) {
  const { updateSettings } = useDebtActions();
  const [text, setText] = useState(income ? toMillionsText(income) : '');
  const [error, setError] = useState<string>();
  const save = async () => {
    const monthlyIncome = parseMillions(text);
    if (!monthlyIncome) return setError('Nhập thu nhập mỗi tháng, ví dụ 18.');
    await updateSettings({ monthlyIncome });
    onClose();
  };
  return (
    <Dialog title="Thu nhập mỗi tháng" onClose={onClose}>
      <DialogForm onSubmit={save} onCancel={onClose} submitLabel="Lưu">
        <p className="mb-4">
          {SITE_NAME} dùng số này để tính tỷ lệ nợ và cảnh báo khi bạn trả nợ quá nhiều so với thu nhập.
        </p>
        <TextField
          label="Thu nhập sau thuế"
          inputMode="decimal"
          suffix="triệu"
          value={text}
          error={error}
          onChange={(event) => {
            setText(event.target.value);
            setError(undefined);
          }}
        />
      </DialogForm>
    </Dialog>
  );
}

/* The three figures pop in one after another, then count up. */
const POP_DELAYS = [620, 730, 840];

interface FactProps {
  label: string;
  value: ReactNode;
  order: 0 | 1 | 2;
  children: ReactNode;
}

function Fact({ label, value, order, children }: FactProps) {
  return (
    <div className="px-5.5 py-4.5 lg:px-7 lg:py-5.5">
      <dt>{label}</dt>
      <dd>
        <p
          className="text-ink type-display animate-enter-pop mt-0.5 origin-left text-[1.9rem] leading-tight tabular-nums"
          style={{ animationDelay: `${POP_DELAYS[order]}ms` }}
        >
          {value}
        </p>
        <div className="mt-1 text-[0.9063rem]">{children}</div>
      </dd>
    </div>
  );
}

export default function Facts({ debts, income }: { debts: UserDebt[]; income: number | null }) {
  const [isEditingIncome, setIsEditingIncome] = useState(false);
  const active = debts.filter((debt) => !isCleared(debt));
  const costliest = getCostliestDebt(active);
  const ratio = income ? getTotalMinimum(debts) / income : null;
  const isOverLimit = ratio !== null && ratio >= WARNING_RATIO;

  return (
    <>
      <dl
        data-tone="paper"
        className="shadow-card divide-line animate-enter-rise mt-4.5 grid rounded-[22px] [animation-delay:420ms] max-md:divide-y md:grid-cols-3 md:divide-x"
      >
        <Fact
          order={0}
          label="Tổng dư nợ"
          value={<CountUp isEager value={getTotalBalance(debts)} delay={POP_DELAYS[0]} format={formatAmount} />}
        >
          {active.length} khoản nợ
        </Fact>
        <Fact
          order={1}
          label="Tiền lãi tháng này"
          value={<CountUp isEager value={getTotalInterest(debts)} delay={POP_DELAYS[1]} format={formatAmount} />}
        >
          {costliest && active.length > 1 ? `Nhiều nhất ở ${costliest.name}` : 'Nếu dư nợ giữ nguyên'}
        </Fact>
        <Fact
          order={2}
          label="Trả nợ trên thu nhập"
          value={
            ratio === null ? (
              'Chưa có'
            ) : (
              <CountUp isEager value={ratio * 100} delay={POP_DELAYS[2]} format={formatPercent} />
            )
          }
        >
          {ratio !== null && (
            <ProgressBar
              value={ratio}
              mark={WARNING_RATIO}
              isOverLimit={isOverLimit}
              enterDelay={900}
              className="mt-2.5 mb-2"
            />
          )}
          <span className={isOverLimit ? 'text-danger font-semibold' : undefined}>
            {ratio === null
              ? 'Nhập thu nhập để tính.'
              : `${isOverLimit ? 'Vượt' : 'Dưới'} mức cảnh báo ${formatPercent(WARNING_RATIO * 100)}.`}
          </span>{' '}
          <button
            type="button"
            onClick={() => setIsEditingIncome(true)}
            className="text-cobalt cursor-pointer py-1 font-semibold whitespace-nowrap underline-offset-3 hover:underline"
          >
            {ratio === null ? 'Nhập ngay' : 'Sửa thu nhập'}
          </button>
        </Fact>
      </dl>
      {isEditingIncome && <IncomeDialog income={income} onClose={() => setIsEditingIncome(false)} />}
    </>
  );
}
