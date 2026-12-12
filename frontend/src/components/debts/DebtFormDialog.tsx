import { useId, useState, type FormEvent } from 'react';
import { useToast } from '@/hooks/useToast';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import Dialog from '@/components/ui/Dialog';
import SegmentedControl from '@/components/ui/SegmentedControl';
import TextField from '@/components/ui/TextField';
import { useSubmit } from '@/hooks/useSubmit';
import { cn } from '@/lib/utils';
import type { UserDebt } from '@/types/debt';
import { readDebtForm, toFormValues, type DebtField, type DebtFormErrors, type DebtFormValues } from './debtForm';
import DebtPreview from './DebtPreview';
import { DEBT_TYPES } from './debtTypes';
import { useDebtActions } from './useDebtActions';

const INTEREST_BASES = [
  { id: 'flat', label: 'Số vay đầu' },
  { id: 'declining', label: 'Giảm dần' },
] as const;

interface DebtFormDialogProps {
  /** The debt to edit. Leave out to add a new one. */
  debt?: UserDebt;
  onClose: () => void;
  onSaved?: (debt: UserDebt) => void;
}

export default function DebtFormDialog({ debt, onClose, onSaved }: DebtFormDialogProps) {
  const actions = useDebtActions();
  const showToast = useToast();
  const { isSending, failure, submit } = useSubmit();
  const dueDayId = useId();
  const [values, setValues] = useState<DebtFormValues>(() => toFormValues(debt));
  const [errors, setErrors] = useState<DebtFormErrors>({});
  const isLoan = values.type === 'LOAN';
  const { input } = readDebtForm(values, debt);

  const update = (change: Partial<DebtFormValues>) => {
    const next = { ...values, ...change };
    setValues(next);
    /* Errors leave as soon as they are fixed, and never appear while typing. */
    const current = readDebtForm(next, debt).errors;
    setErrors(Object.fromEntries(Object.keys(errors).map((field) => [field, current[field as DebtField]])));
  };
  const field = (name: DebtField) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (event: { target: { value: string } }) => update({ [name]: event.target.value }),
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const { errors: found } = readDebtForm(values, debt);
    setErrors(found);
    if (!input) {
      const firstField = [...event.currentTarget.elements].find(
        (element): element is HTMLInputElement =>
          element instanceof HTMLInputElement && Boolean(found[element.name as DebtField]),
      );
      firstField?.focus();
      return;
    }
    void submit(async () => {
      const saved = debt ? await actions.update(debt.id, input) : await actions.create(input);
      showToast(`Đã lưu ${saved.name}.`);
      onClose();
      onSaved?.(saved);
    });
  };

  return (
    <Dialog
      title={debt ? 'Sửa khoản nợ' : 'Thêm khoản nợ'}
      onClose={onClose}
      className="w-[min(56.25rem,100%-1.75rem)]"
    >
      <div className="grid md:grid-cols-[minmax(0,1fr)_19.75rem]">
        <div className="px-4 pt-3.5 md:order-1 md:py-5 md:pr-5 md:pl-0 md:*:h-full">
          <DebtPreview input={input} />
        </div>
        <form noValidate onSubmit={handleSubmit} className="px-5 pt-4 sm:px-8">
          <fieldset>
            <legend className="text-ink text-[0.9375rem] font-semibold">Loại nợ</legend>
            <div className="mt-1.5 grid grid-cols-2 gap-2.25 sm:grid-cols-4">
              {DEBT_TYPES.map(({ id, icon: Icon, label }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={id === values.type}
                  onClick={() => update({ type: id })}
                  className={cn(
                    'flex cursor-pointer items-center gap-2 rounded-[13px] border px-3 py-2.75 text-[0.9063rem] leading-tight font-medium transition-colors sm:flex-col sm:gap-1.5 sm:px-1 sm:pt-3.25 sm:pb-2.75',
                    id === values.type
                      ? 'border-cobalt bg-ice text-cobalt ring-cobalt ring-1'
                      : 'border-field hover:border-[#8ea3d6]',
                  )}
                >
                  <Icon size={22} strokeWidth={1.75} aria-hidden />
                  {label}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="mt-4 grid gap-x-4 gap-y-3.5 min-[23rem]:grid-cols-2">
            <TextField {...field('name')} label="Tên khoản nợ" maxLength={100} />
            <TextField {...field('lender')} label="Bên cho vay" maxLength={100} placeholder="Nếu có" />
            {isLoan && (
              <TextField {...field('originalAmount')} label="Số tiền vay ban đầu" inputMode="decimal" suffix="triệu" />
            )}
            <TextField {...field('balance')} label="Dư nợ hiện tại" inputMode="decimal" suffix="triệu" />
            <TextField {...field('annualRate')} label="Lãi mỗi năm" inputMode="decimal" suffix="%" />
            {isLoan && (
              <>
                <TextField {...field('termMonths')} label="Kỳ hạn" inputMode="numeric" suffix="tháng" />
                <TextField {...field('upfrontFeeRate')} label="Phí trừ khi giải ngân" inputMode="decimal" suffix="%" />
              </>
            )}
            <TextField {...field('minPayment')} label="Trả tối thiểu mỗi tháng" inputMode="decimal" suffix="triệu" />
            <div>
              <label htmlFor={dueDayId} className="text-ink block text-[0.9375rem] font-semibold">
                Ngày đến hạn
              </label>
              <select
                id={dueDayId}
                value={values.dueDay}
                onChange={(event) => update({ dueDay: Number(event.target.value) })}
                className="rounded-control border-field text-ink focus:border-cobalt focus:ring-cobalt/15 short:h-12.5 mt-1.5 block h-13.5 w-full border bg-white px-3.5 text-base outline-none focus:ring-4"
              >
                {Array.from({ length: 31 }, (_, index) => index + 1).map((day) => (
                  <option key={day} value={day}>
                    Ngày {day}
                  </option>
                ))}
              </select>
            </div>
            {isLoan && (
              <div>
                <p className="text-ink mb-1.5 text-[0.9375rem] font-semibold">Lãi tính trên</p>
                <SegmentedControl
                  label="Lãi tính trên"
                  options={INTEREST_BASES}
                  value={values.isFlatRate ? 'flat' : 'declining'}
                  onChange={(id) => update({ isFlatRate: id === 'flat' })}
                />
              </div>
            )}
          </div>

          {failure && <Alert title={failure} />}
          <div className="sticky bottom-0 -mx-5 mt-5 flex justify-end gap-2.5 bg-white px-5 pt-3.5 pb-5 max-sm:*:flex-1 sm:-mx-8 sm:px-8 sm:pb-6">
            <Button variant="secondary" className="min-h-12 px-5.5" onClick={onClose}>
              Huỷ
            </Button>
            <Button
              type="submit"
              className="min-h-12 px-5.5 shadow-none"
              busyLabel={isSending ? 'Đang lưu' : undefined}
            >
              Lưu khoản nợ
            </Button>
          </div>
        </form>
      </div>
    </Dialog>
  );
}
