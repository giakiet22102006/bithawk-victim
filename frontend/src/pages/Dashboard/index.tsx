import { Clock, FileText, ShieldCheck } from 'lucide-react';
import JourneyBanner from '@/components/app/JourneyBanner';
import PageHeader from '@/components/app/PageHeader';
import AddDebtButton from '@/components/debts/AddDebtButton';
import ButtonLink from '@/components/ui/ButtonLink';
import Card from '@/components/ui/Card';
import CountUp from '@/components/ui/CountUp';
import IconChip from '@/components/ui/IconChip';
import { PATHS, SITE_NAME } from '@/constants/site';
import { useUser } from '@/hooks/useAuth';
import { useDebts } from '@/hooks/useDebts';
import { useToday } from '@/hooks/useToday';
import type { UserDebt } from '@/types/debt';
import { getGivenName } from '@/utils/authRules';
import { formatLongDay, formatMonth } from '@/utils/date';
import { getMonthItems, getPlans, getProgress, isCleared, neverEnds } from '@/utils/debts';
import { formatAmount, formatMonths, formatPercent } from '@/utils/format';
import BalanceChart from './components/BalanceChart';
import ExtraPaymentButton from './components/ExtraPaymentButton';
import Facts from './components/Facts';
import MonthList from './components/MonthList';
import Tip from './components/Tip';

const FIRST_STEPS = [
  { icon: FileText, title: 'Cần chuẩn bị gì?', answer: 'Hợp đồng vay hoặc sao kê gần nhất.' },
  { icon: Clock, title: 'Mất bao lâu?', answer: 'Khoảng một phút cho mỗi khoản nợ.' },
  { icon: ShieldCheck, title: 'Có an toàn không?', answer: 'Không cần mật khẩu ngân hàng hay mã OTP.' },
];

function Newcomer() {
  return (
    <>
      <JourneyBanner progress={null} isTall>
        <h2 className="type-display max-w-[9.5em] text-[2.05rem] leading-tight lg:text-[3.1rem]">
          Bắt đầu từ khoản nợ đầu tiên
        </h2>
        <p className="mt-3 mb-5.5">Nhập một khoản nợ, {SITE_NAME} cho bạn biết lãi thật đang trả và ngày bạn hết nợ.</p>
        <AddDebtButton />
      </JourneyBanner>
      <div className="mt-4.5 grid gap-4.5 lg:grid-cols-3">
        {FIRST_STEPS.map(({ icon, title, answer }) => (
          <Card key={title} className="flex gap-3.5">
            <IconChip icon={icon} size="ml" />
            <p>
              <span className="text-ink block font-semibold">{title}</span>
              {answer}
            </p>
          </Card>
        ))}
      </div>
    </>
  );
}

function DebtFree({ debts }: { debts: UserDebt[] }) {
  const repaid = debts.reduce((sum, { originalAmount }) => sum + originalAmount, 0);
  return (
    <JourneyBanner progress={1} isTall>
      <h2 className="type-display text-[2.05rem] leading-tight lg:text-[3.1rem]">Bạn đã hết nợ!</h2>
      <p className="mt-3 mb-5.5">
        Bạn đã trả xong {debts.length} khoản, tổng {formatAmount(repaid)}. Từ tháng sau, số tiền trả nợ là của bạn.
      </p>
      <ButtonLink to={PATHS.debts} className="min-h-12 px-5.5 shadow-none">
        Xem lại hành trình
      </ButtonLink>
    </JourneyBanner>
  );
}

function Journey({ debts, extraPayment, income }: { debts: UserDebt[]; extraPayment: number; income: number | null }) {
  const today = useToday();
  const { plan, minimum } = getPlans(debts, extraPayment);
  const progress = getProgress(debts);
  const isEndless = neverEnds(plan);
  const monthsSaved = minimum.months - plan.months;

  return (
    <>
      <JourneyBanner progress={progress}>
        <p>{isEndless ? 'Với mức trả hiện tại' : 'Bạn sẽ hết nợ vào'}</p>
        <h2 className="type-display mt-0.75 mb-2 text-[2.6rem] leading-tight tabular-nums max-[23rem]:text-[2.2rem] lg:text-[3.5rem]">
          {/* The finish date runs forward month by month. */}
          {isEndless ? (
            'Nợ chưa giảm'
          ) : (
            <CountUp
              isEager
              value={plan.months}
              delay={500}
              duration={1400}
              format={(months) => `Tháng ${formatMonth(Math.round(months))}`}
            />
          )}
        </h2>
        <p className="mb-5.5">
          {isEndless ? (
            'Số tiền trả mỗi tháng chưa đủ tiền lãi. Hãy trả thêm để dư nợ bắt đầu giảm.'
          ) : (
            <>
              Còn <CountUp isEager value={plan.months} delay={500} format={formatMonths} />
              {neverEnds(minimum) ? (
                ', thay vì không bao giờ hết nếu chỉ trả tối thiểu'
              ) : monthsSaved > 0 ? (
                <>
                  , sớm hơn <CountUp isEager value={monthsSaved} delay={500} format={formatMonths} /> so với chỉ trả tối
                  thiểu
                </>
              ) : null}
              .
              {progress >= 0.01 && (
                <>
                  {' '}
                  Bạn đã đi được{' '}
                  <CountUp
                    isEager
                    value={Math.round(progress * 100)}
                    delay={500}
                    format={(percent) => formatPercent(Math.round(percent))}
                  />{' '}
                  chặng đường.
                </>
              )}
            </>
          )}
        </p>
        <ExtraPaymentButton
          debts={debts}
          extraPayment={extraPayment}
          label={extraPayment ? 'Đổi số tiền trả thêm' : 'Trả thêm mỗi tháng'}
          className="min-h-12 px-5.5 shadow-none"
        />
      </JourneyBanner>
      <Facts debts={debts} income={income} />
      <div className="mt-4.5 grid grid-cols-[minmax(0,1fr)] gap-4.5 xl:grid-cols-[minmax(0,1.22fr)_minmax(0,1fr)]">
        <MonthList items={getMonthItems(debts, extraPayment, today)} />
        {!isEndless && (
          <Card aria-labelledby="balance-title" className="animate-enter-rise [animation-delay:760ms]">
            <h2 id="balance-title" className="type-display text-xl leading-tight">
              Dư nợ còn lại
            </h2>
            <BalanceChart plan={plan} minimum={minimum} />
          </Card>
        )}
      </div>
      <Tip debts={debts} extraPayment={extraPayment} />
    </>
  );
}

export default function Dashboard() {
  const user = useUser();
  const debts = useDebts();
  const today = useToday();
  if (!user || !debts) return null;

  const isNew = debts.length === 0;
  return (
    <>
      <div className="animate-enter-rise [animation-delay:60ms]">
        <PageHeader
          title={`Chào ${getGivenName(user.name)}`}
          subtitle={formatLongDay(today)}
          action={!isNew && <AddDebtButton isCompact className="shrink-0" />}
        />
      </div>
      {isNew ? (
        <Newcomer />
      ) : debts.every(isCleared) ? (
        <DebtFree debts={debts} />
      ) : (
        <Journey debts={debts} extraPayment={user.extraPayment} income={user.monthlyIncome} />
      )}
    </>
  );
}
