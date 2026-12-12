import { ArrowLeft, CalendarClock, Check, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useToast } from '@/hooks/useToast';
import DebtFormDialog from '@/components/debts/DebtFormDialog';
import { getDebtType } from '@/components/debts/debtTypes';
import PayButton from '@/components/debts/PayButton';
import { useDebtActions } from '@/components/debts/useDebtActions';
import Card from '@/components/ui/Card';
import Dialog from '@/components/ui/Dialog';
import DialogForm from '@/components/ui/DialogForm';
import IconChip from '@/components/ui/IconChip';
import ProgressBar from '@/components/ui/ProgressBar';
import { PATHS } from '@/constants/site';
import { useToday } from '@/hooks/useToday';
import type { UserDebt } from '@/types/debt';
import { formatDate, formatDay, parseDate } from '@/utils/date';
import { getDue, getProgress, isCleared } from '@/utils/debts';
import { describeDue, isDueSoon } from '@/utils/dueText';
import { calcDebtRates } from '@/utils/finance';
import { formatAmount, formatPercent } from '@/utils/format';
import { getRateLines } from '@/utils/rateLines';

const RECENT = 5;

function DeleteDialog({ debt, onClose }: { debt: UserDebt; onClose: () => void }) {
  const { remove } = useDebtActions();
  const showToast = useToast();
  const navigate = useNavigate();
  return (
    <Dialog title="Xoá khoản nợ?" onClose={onClose}>
      <DialogForm
        isDangerous
        submitLabel="Xoá khoản nợ"
        busyLabel="Đang xoá"
        cancelLabel="Giữ lại"
        onCancel={onClose}
        onSubmit={async () => {
          await remove(debt.id);
          showToast(`Đã xoá ${debt.name}.`);
          navigate(PATHS.debts, { replace: true });
        }}
      >
        <p>
          <strong className="text-ink font-semibold">{debt.name}</strong> và lịch sử trả nợ sẽ bị xoá vĩnh viễn.
        </p>
      </DialogForm>
    </Dialog>
  );
}

function NextPayment({ debt, plannedAmount }: { debt: UserDebt; plannedAmount: number }) {
  const due = getDue(debt, useToday());
  const isDone = isCleared(debt);
  const tone = isDone || due.isPaid ? 'green' : due.daysLeft < 0 ? 'red' : isDueSoon(due) ? 'warm' : 'sky';
  return (
    <div className="bg-ice mt-4.5 flex flex-wrap items-center gap-x-3.5 gap-y-3 rounded-2xl p-4">
      <IconChip icon={isDone || due.isPaid ? Check : CalendarClock} tone={tone} size="ml" />
      <p className="min-w-40 flex-1">
        <span className="text-ink block font-semibold">
          {isDone ? 'Đã trả hết khoản này' : due.isPaid ? 'Tháng này đã trả' : describeDue(due)}
        </span>
        {isDone
          ? 'Không còn kỳ nào phải trả'
          : due.isPaid
            ? `Kỳ tới ngày ${formatDay(due.date)}`
            : `Trả ít nhất ${formatAmount(Math.min(debt.minPayment, debt.payoffAmount))}`}
      </p>
      {!isDone && (
        <PayButton debt={debt} plannedAmount={plannedAmount} variant={due.isPaid ? 'secondary' : 'primary'} />
      )}
    </div>
  );
}

function RateStatement({ debt }: { debt: UserDebt }) {
  const lines = getRateLines(calcDebtRates(debt));
  const rows = [
    ['Tính trên số vay ban đầu', lines.onOriginalAmount],
    ['Phí trừ khi giải ngân', lines.upfrontFee],
    ['Lãi kép theo tháng', lines.compounding],
  ] as const;
  const rowClass = 'flex justify-between gap-3.5 border-b border-dashed border-[#c3d0ee] py-2.75 text-[0.9688rem]';
  return (
    <dl className="border-line mt-5.5 rounded-2xl border px-4.5 pt-1.5 pb-4 tabular-nums">
      <div className={rowClass}>
        <dt>Lãi được quảng cáo</dt>
        <dd className="text-ink font-semibold">{formatPercent(lines.advertised)}</dd>
      </div>
      {rows
        .filter(([, added]) => added >= 0.05)
        .map(([label, added]) => (
          <div key={label} className={rowClass}>
            <dt>{label}</dt>
            <dd className="text-ink font-semibold whitespace-nowrap">+ {formatPercent(added)}</dd>
          </div>
        ))}
      <div className="text-ink flex items-end justify-between gap-3.5 pt-3 font-semibold">
        <dt>Lãi bạn thực trả mỗi năm</dt>
        <dd className="type-display bg-[linear-gradient(transparent_58%,#ffd48c_58%,#ffd48c_94%,transparent_94%)] px-1 text-[2.1rem] leading-none">
          {formatPercent(lines.effective)}
        </dd>
      </div>
    </dl>
  );
}

const iconButtonClass =
  'hover:bg-ice hover:text-ink grid size-11 shrink-0 cursor-pointer place-items-center rounded-[11px] transition-colors';

export default function DebtDetail({ debt, plannedAmount }: { debt: UserDebt; plannedAmount: number }) {
  const [dialog, setDialog] = useState<'edit' | 'delete' | null>(null);
  const { label } = getDebtType(debt.type);
  const close = () => setDialog(null);
  return (
    <Card aria-labelledby="debt-title" className="xl:sticky xl:top-7.5">
      <div className="flex items-center gap-1">
        <Link to={PATHS.debts} aria-label="Quay lại danh sách" className={`${iconButtonClass} -ml-2.5 xl:hidden`}>
          <ArrowLeft size={22} strokeWidth={1.75} aria-hidden />
        </Link>
        <div className="min-w-0 flex-1">
          <h2 id="debt-title" className="type-display text-[1.4rem] leading-tight break-words">
            {debt.name}
          </h2>
          <p className="break-words">
            {[debt.name !== label && label, debt.lender].filter(Boolean).join(', ') || 'Chưa ghi bên cho vay'}
          </p>
        </div>
        <button
          type="button"
          aria-label="Sửa khoản nợ"
          title="Sửa"
          className={iconButtonClass}
          onClick={() => setDialog('edit')}
        >
          <Pencil size={19} strokeWidth={1.75} aria-hidden />
        </button>
        <button
          type="button"
          aria-label="Xoá khoản nợ"
          title="Xoá"
          className={iconButtonClass}
          onClick={() => setDialog('delete')}
        >
          <Trash2 size={19} strokeWidth={1.75} aria-hidden />
        </button>
      </div>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-x-4 tabular-nums">
        <p>
          Dư nợ
          <span className="text-ink type-display block text-[2.35rem] leading-tight">{formatAmount(debt.balance)}</span>
        </p>
        <p className="pb-1">trên {formatAmount(debt.originalAmount)} ban đầu</p>
      </div>
      <ProgressBar value={getProgress([debt])} className="mt-3" />
      <NextPayment debt={debt} plannedAmount={plannedAmount} />
      <RateStatement debt={debt} />

      <h3 className="mt-5.5 font-semibold">Các lần trả gần đây</h3>
      {debt.payments.length ? (
        <ul className="divide-line divide-y tabular-nums">
          {debt.payments.slice(0, RECENT).map(({ id, amount, paidOn }) => (
            <li key={id} className="flex justify-between gap-4 py-2.5 text-[0.9688rem]">
              {formatDate(parseDate(paidOn))}
              <span className="text-ink font-semibold">{formatAmount(amount)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2">Chưa có lần trả nào.</p>
      )}

      {dialog === 'edit' && <DebtFormDialog debt={debt} onClose={close} />}
      {dialog === 'delete' && <DeleteDialog debt={debt} onClose={close} />}
    </Card>
  );
}
