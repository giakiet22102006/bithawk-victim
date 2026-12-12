import { useState, type FormEvent } from 'react';
import Button from '@/components/ui/Button';
import SegmentedControl from '@/components/ui/SegmentedControl';
import TextField from '@/components/ui/TextField';
import { parseDecimal, parseMillions } from '@/utils/decimal';
import type { RateTerms } from '@/utils/finance';

const BASES = [
  { id: 'flat', label: 'Trên số vay đầu' },
  { id: 'declining', label: 'Trên dư nợ còn lại' },
] as const;

/* Same limits as a saved debt. */
const FIELDS = [
  { name: 'amount', label: 'Số tiền vay', suffix: 'triệu', hint: 'Lớn hơn 0' },
  { name: 'months', label: 'Kỳ hạn', suffix: 'tháng', hint: 'Từ 1 đến 360' },
  { name: 'rate', label: 'Lãi mỗi năm', suffix: '%', hint: 'Từ 0 đến 200' },
  { name: 'fee', label: 'Phí giải ngân', suffix: '%', hint: 'Từ 0 đến 20' },
] as const;

type Field = (typeof FIELDS)[number]['name'];

const isBetween = (value: number | undefined, min: number, max: number): value is number =>
  value !== undefined && value >= min && value <= max;

export default function RateForm({ onSubmit }: { onSubmit: (loan: RateTerms) => void }) {
  const [values, setValues] = useState<Record<Field, string>>({ amount: '20', months: '12', rate: '18', fee: '3' });
  const [base, setBase] = useState<(typeof BASES)[number]['id']>('flat');
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const amount = parseMillions(values.amount);
    const months = parseDecimal(values.months);
    const rate = parseDecimal(values.rate);
    const fee = parseDecimal(values.fee || '0');
    const isValid = {
      amount: isBetween(amount, 1, 1e12),
      months: isBetween(months, 1, 360) && Number.isInteger(months),
      rate: isBetween(rate, 0, 200),
      fee: isBetween(fee, 0, 20),
    };
    setErrors(Object.fromEntries(FIELDS.filter(({ name }) => !isValid[name]).map(({ name, hint }) => [name, hint])));
    if (Object.values(isValid).includes(false)) return;
    onSubmit({
      originalAmount: amount!,
      termMonths: months!,
      annualRate: rate!,
      upfrontFeeRate: fee!,
      isFlatRate: base === 'flat',
    });
  };

  return (
    <form noValidate onSubmit={submit} className="border-line mt-2.5 grid grid-cols-2 gap-2.5 rounded-2xl border p-3.5">
      {FIELDS.map(({ name, label, suffix }) => (
        <TextField
          key={name}
          label={label}
          suffix={suffix}
          error={errors[name]}
          inputMode="decimal"
          value={values[name]}
          onChange={(event) => setValues({ ...values, [name]: event.target.value })}
          className="short:h-11 h-11 pr-14 pl-3"
        />
      ))}
      <div className="col-span-2">
        <SegmentedControl label="Lãi tính trên" options={BASES} value={base} onChange={setBase} />
      </div>
      <Button type="submit" className="col-span-2 min-h-11 rounded-[11px] text-sm shadow-none">
        Tính lãi thật
      </Button>
    </form>
  );
}
