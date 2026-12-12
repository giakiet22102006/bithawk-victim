import { useState } from 'react';
import { useToast } from '@/hooks/useToast';
import { useDebtActions } from '@/components/debts/useDebtActions';
import Button from '@/components/ui/Button';
import Dialog from '@/components/ui/Dialog';
import DialogForm from '@/components/ui/DialogForm';
import RangeField from '@/components/ui/RangeField';
import type { UserDebt } from '@/types/debt';
import { formatMonth } from '@/utils/date';
import { getPlans, getTotalMinimum, neverEnds } from '@/utils/debts';
import { formatAmount, formatMonths } from '@/utils/format';

const STEP = 100_000;
const MIN_CEILING = 5_000_000;

interface ExtraPaymentProps {
  debts: UserDebt[];
  extraPayment: number;
}

function ExtraPaymentDialog({ debts, extraPayment, onClose }: ExtraPaymentProps & { onClose: () => void }) {
  const { updateSettings } = useDebtActions();
  const showToast = useToast();
  const [amount, setAmount] = useState(extraPayment);
  const { plan, minimum } = getPlans(debts, amount);
  const ceiling = Math.ceil(Math.max(MIN_CEILING, extraPayment, getTotalMinimum(debts) * 2) / STEP) * STEP;
  const isEndless = neverEnds(plan);

  const save = async () => {
    await updateSettings({ extraPayment: amount });
    showToast(amount ? `Kế hoạch mới: trả thêm ${formatAmount(amount)} mỗi tháng.` : 'Đã bỏ phần trả thêm.');
    onClose();
  };

  return (
    <Dialog title="Trả thêm mỗi tháng" onClose={onClose}>
      <DialogForm onSubmit={save} onCancel={onClose} submitLabel="Dùng kế hoạch này">
        <p className="mb-5">Số tiền ngoài mức tối thiểu, dồn vào khoản có lãi cao nhất trước.</p>
        <RangeField
          label="Trả thêm"
          min={0}
          max={ceiling}
          step={STEP}
          value={amount}
          format={(value) => (value === 0 ? 'Không trả thêm' : formatAmount(value))}
          onChange={setAmount}
        />
        <dl aria-live="polite" className="border-line mt-3 grid grid-cols-2 gap-5 border-t pt-5 tabular-nums">
          <div>
            <dt>Hết nợ sau</dt>
            <dd>
              <span className="text-ink type-display block text-[1.7rem] leading-tight">
                {isEndless ? 'Chưa hết' : formatMonths(plan.months)}
              </span>
              {isEndless ? 'cần trả thêm' : `vào tháng ${formatMonth(plan.months)}`}
            </dd>
          </div>
          <div>
            <dt>Tiền lãi bớt được</dt>
            <dd>
              <span className="text-cobalt type-display block text-[1.7rem] leading-tight">
                {isEndless || neverEnds(minimum)
                  ? 'Rất nhiều'
                  : formatAmount(minimum.totalInterest - plan.totalInterest)}
              </span>
              so với trả tối thiểu
            </dd>
          </div>
        </dl>
      </DialogForm>
    </Dialog>
  );
}

export default function ExtraPaymentButton({
  label,
  className,
  ...props
}: ExtraPaymentProps & { label: string; className?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button className={className} onClick={() => setIsOpen(true)}>
        {label}
      </Button>
      {isOpen && <ExtraPaymentDialog {...props} onClose={() => setIsOpen(false)} />}
    </>
  );
}
