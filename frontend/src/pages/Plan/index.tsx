import { useState } from 'react';
import PageHeader from '@/components/app/PageHeader';
import AddDebtButton from '@/components/debts/AddDebtButton';
import { useDebtActions } from '@/components/debts/useDebtActions';
import Hawk from '@/components/Hawk';
import ButtonLink from '@/components/ui/ButtonLink';
import Card from '@/components/ui/Card';
import { PATHS } from '@/constants/site';
import { useUser } from '@/hooks/useAuth';
import { useDebts } from '@/hooks/useDebts';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useSubmit } from '@/hooks/useSubmit';
import { useToast } from '@/hooks/useToast';
import { cn } from '@/lib/utils';
import type { UserDebt } from '@/types/debt';
import { getTotalMinimum, isCleared, neverEnds } from '@/utils/debts';
import { formatAmount } from '@/utils/format';
import { getRepaymentPlan } from '@/utils/plan';
import Comparison from './components/Comparison';
import PayoffLanes from './components/PayoffLanes';
import PlanControls from './components/PlanControls';
import PlanScene from './components/PlanScene';
import Schedule from './components/Schedule';
import { getLaneId, type PlanWay } from './ways';

/** The slider reaches at least this far. */
const MIN_CEILING = 10_000_000;

function Planner({ debts, saved }: { debts: UserDebt[]; saved: number }) {
  const [way, setWay] = useState<PlanWay>('avalanche');
  const [extra, setExtra] = useState(saved);
  const [highlighted, setHighlighted] = useState<string[]>([]);
  const isWide = useMediaQuery('(min-width: 80rem)');
  const { updateSettings } = useDebtActions();
  const { isSending, failure, submit } = useSubmit();
  const showToast = useToast();

  const plans = {
    avalanche: getRepaymentPlan(debts, extra, 'avalanche'),
    snowball: getRepaymentPlan(debts, extra, 'snowball'),
    minimum: getRepaymentPlan(debts, 0, 'minimum'),
  };
  const plan = plans[way];
  const isEndless = neverEnds(plan);
  const ceiling = Math.ceil(Math.max(MIN_CEILING, saved, getTotalMinimum(debts) * 2) / 100_000) * 100_000;

  const save = () =>
    submit(async () => {
      await updateSettings({ extraPayment: extra });
      showToast(extra ? `Kế hoạch mới: trả thêm ${formatAmount(extra)} mỗi tháng.` : 'Đã bỏ phần trả thêm.');
    });

  return (
    <>
      <section
        aria-label="Kế hoạch của bạn"
        data-tone="paper"
        className={cn(
          'shadow-card animate-enter-rise relative isolate overflow-hidden rounded-[22px] bg-[linear-gradient(#aac7fb,#d3e1fd_44%,#fff1dc)] [animation-delay:100ms] lg:rounded-[26px]',
          isWide && 'min-h-150',
        )}
      >
        {/* The controls come first for keyboards and screen readers; the scene fills in behind or below. */}
        <div className={cn(isWide ? 'w-104 p-5.5' : 'p-3.5 pb-0')}>
          <PlanControls
            way={way}
            onWayChange={setWay}
            extra={extra}
            onExtraChange={setExtra}
            saved={saved}
            ceiling={ceiling}
            plan={plan}
            minimum={plans.minimum}
            isSaving={isSending}
            failure={failure}
            onSave={save}
          />
        </div>
        <PlanScene
          plan={isEndless ? null : plan}
          isWide={isWide}
          onHighlight={setHighlighted}
          onPick={(debtId) => {
            const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            document
              .getElementById(getLaneId(debtId))
              ?.scrollIntoView({ block: 'center', behavior: isStill ? 'auto' : 'smooth' });
          }}
        />
      </section>
      {!isEndless && <PayoffLanes plan={plan} highlighted={highlighted} />}
      <Comparison plans={plans} way={way} onWayChange={setWay} />
      {!isEndless && <Schedule plan={plan} />}
    </>
  );
}

/** Nothing left to plan: either no debt was ever entered, or all are paid. */
function NothingToPlan({ isNew }: { isNew: boolean }) {
  return (
    <Card className="animate-enter-rise py-14 text-center [animation-delay:80ms]">
      <Hawk shade="blue" className="mx-auto w-28" />
      <h2 className="type-display mt-5 text-xl">{isNew ? 'Chưa có khoản nợ để lập kế hoạch' : 'Bạn đã hết nợ!'}</h2>
      <p className="mx-auto mt-2 mb-6 max-w-md">
        {isNew
          ? 'Nhập khoản nợ đầu tiên, bạn sẽ thấy ngày hết nợ và thứ tự nên trả.'
          : 'Không còn khoản nào phải trả, nên cũng không cần kế hoạch.'}
      </p>
      {isNew ? <AddDebtButton /> : <ButtonLink to={PATHS.debts}>Xem lại các khoản đã trả</ButtonLink>}
    </Card>
  );
}

export default function Plan() {
  const user = useUser();
  const debts = useDebts();
  if (!user || !debts) return null;

  return (
    <>
      <div className="animate-enter-rise [animation-delay:40ms]">
        <PageHeader title="Kế hoạch trả nợ" subtitle="Chọn cách trả, ngày hết nợ đổi ngay" />
      </div>
      {debts.every(isCleared) ? (
        <NothingToPlan isNew={debts.length === 0} />
      ) : (
        <Planner debts={debts} saved={user.extraPayment} />
      )}
    </>
  );
}
