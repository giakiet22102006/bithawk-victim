import { useState } from 'react';
import { useToast } from '@/hooks/useToast';
import Button from '@/components/ui/Button';
import type { ButtonVariant } from '@/components/ui/buttonStyles';
import Dialog from '@/components/ui/Dialog';
import DialogForm from '@/components/ui/DialogForm';
import TextField from '@/components/ui/TextField';
import { useToday } from '@/hooks/useToday';
import type { UserDebt } from '@/types/debt';
import { toDateString } from '@/utils/date';
import { isCleared } from '@/utils/debts';
import { parseMillions, toMillionsText } from '@/utils/decimal';
import { formatAmount } from '@/utils/format';
import { useDebtActions } from './useDebtActions';

interface PayButtonProps {
  debt: UserDebt;
  /** What the plan asks for this month. */
  plannedAmount: number;
  variant?: ButtonVariant;
  className?: string;
}

function PaymentDialog({ debt, plannedAmount, onClose }: PayButtonProps & { onClose: () => void }) {
  const { pay } = useDebtActions();
  const showToast = useToast();
  const today = toDateString(useToday());
  const [text, setText] = useState(toMillionsText(plannedAmount));
  const [paidOn, setPaidOn] = useState(today);
  const [errors, setErrors] = useState<{ amount?: string; paidOn?: string }>({});

  const minimum = Math.min(debt.minPayment, debt.payoffAmount);
  const options = [
    { label: 'Tối thiểu', amount: minimum },
    ...(plannedAmount > minimum ? [{ label: 'Theo kế hoạch', amount: plannedAmount }] : []),
    { label: 'Trả hết', amount: debt.payoffAmount },
  ];

  const save = async () => {
    const amount = parseMillions(text);
    const found = {
      amount: amount ? undefined : 'Nhập số tiền đã trả, ví dụ 1,5.',
      paidOn: paidOn && paidOn <= today ? undefined : 'Chọn ngày trong quá khứ hoặc hôm nay.',
    };
    setErrors(found);
    if (found.amount || found.paidOn) return;

    /* Leaving the amount out lets the server clear the debt to the last dong. */
    const isFull = amount === debt.payoffAmount;
    const updated = await pay(debt.id, { amount: isFull ? undefined : amount, paidOn });
    showToast(
      isCleared(updated)
        ? `Bạn đã trả hết ${debt.name}!`
        : `Đã ghi ${formatAmount(updated.payments[0]?.amount ?? 0)} cho ${debt.name}. Bạn vừa tiến thêm một đoạn.`,
    );
    onClose();
  };

  return (
    <Dialog title="Ghi nhận đã trả" onClose={onClose}>
      <DialogForm onSubmit={save} onCancel={onClose} submitLabel="Lưu">
        <p>
          <strong className="text-ink font-semibold">{debt.name}</strong>, dư nợ {formatAmount(debt.balance)}
        </p>
        <div className="mt-4 space-y-4">
          <TextField
            label="Số tiền đã trả"
            inputMode="decimal"
            suffix="triệu"
            value={text}
            error={errors.amount}
            onChange={(event) => {
              setText(event.target.value);
              setErrors({ ...errors, amount: undefined });
            }}
            hint={
              <div className="mt-2.5 flex flex-wrap gap-2">
                {options.map(({ label, amount }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setText(toMillionsText(amount))}
                    className="border-field hover:border-cobalt hover:text-cobalt min-h-10.5 cursor-pointer rounded-[10px] border px-3 text-[0.9063rem] font-medium transition-colors"
                  >
                    {label}: {formatAmount(amount)}
                  </button>
                ))}
              </div>
            }
          />
          <TextField
            label="Ngày trả"
            type="date"
            max={today}
            value={paidOn}
            error={errors.paidOn}
            onChange={(event) => {
              setPaidOn(event.target.value);
              setErrors({ ...errors, paidOn: undefined });
            }}
          />
        </div>
      </DialogForm>
    </Dialog>
  );
}

export default function PayButton({ variant, className, ...props }: PayButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button
        variant={variant}
        aria-label={`Ghi đã trả ${props.debt.name}`}
        className={`min-h-10.5 rounded-[10px] px-4 text-[0.9375rem] shadow-none ${className ?? ''}`}
        onClick={() => setIsOpen(true)}
      >
        Ghi đã trả
      </Button>
      {isOpen && <PaymentDialog {...props} onClose={() => setIsOpen(false)} />}
    </>
  );
}
