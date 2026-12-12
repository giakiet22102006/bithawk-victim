import { Lightbulb } from 'lucide-react';
import IconChip from '@/components/ui/IconChip';
import type { UserDebt } from '@/types/debt';
import { getPlans, getPriorityDebt, neverEnds } from '@/utils/debts';
import { formatAmount, formatMonths } from '@/utils/format';
import ExtraPaymentButton from './ExtraPaymentButton';

const SUGGESTED_EXTRA = 1_000_000;

/** One thing to do next: start paying extra, or where to send the extra money. */
export default function Tip({ debts, extraPayment }: { debts: UserDebt[]; extraPayment: number }) {
  const priority = getPriorityDebt(debts);
  if (!priority) return null;
  const { plan, minimum } = getPlans(debts, SUGGESTED_EXTRA);
  const monthsSaved = minimum.months - plan.months;

  return (
    <section
      data-tone="night"
      aria-label="Gợi ý"
      className="animate-enter-rise mt-4.5 flex flex-wrap items-center gap-x-4 gap-y-4 rounded-[22px] bg-[radial-gradient(420px_200px_at_100%_0,#2a51bf,transparent)] p-5 [--color-body:#c4d1f8] sm:flex-nowrap sm:px-6.5 sm:py-5.5 [animation-delay:1050ms]"
    >
      <IconChip icon={Lightbulb} tone="glass" size="ml" className="animate-wiggle" delay={1900} />
      {extraPayment > 0 ? (
        <p className="min-w-0 flex-1">
          Tháng này nên dồn {formatAmount(extraPayment)} trả thêm vào{' '}
          <strong className="text-ink font-semibold">{priority.name}</strong>. Đây là khoản có lãi cao nhất, trả trước
          sẽ bớt nhiều tiền lãi nhất.
        </p>
      ) : (
        <>
          <p className="min-w-0 flex-1">
            {neverEnds(minimum) ? (
              <>Trả đúng mức tối thiểu thì nợ của bạn sẽ không bao giờ hết. Hãy thử trả thêm mỗi tháng.</>
            ) : (
              <>
                Trả thêm {formatAmount(SUGGESTED_EXTRA)} mỗi tháng giúp bạn{' '}
                {monthsSaved > 0 && <>hết nợ sớm hơn {formatMonths(monthsSaved)} và </>}bớt{' '}
                <strong className="text-ink font-semibold">
                  {formatAmount(minimum.totalInterest - plan.totalInterest)}
                </strong>{' '}
                tiền lãi.
              </>
            )}
          </p>
          <ExtraPaymentButton
            debts={debts}
            extraPayment={extraPayment}
            label="Thử xem"
            className="min-h-10.5 rounded-[10px] px-4 text-[0.9375rem] shadow-none max-sm:w-full"
          />
        </>
      )}
    </section>
  );
}
