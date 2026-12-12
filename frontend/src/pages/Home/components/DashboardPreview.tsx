import { Bell, CreditCard, LayoutDashboard, MessageCircle, Route, Settings, Sprout, Wallet } from 'lucide-react';
import LogoTile from '@/components/LogoTile';
import IconChip from '@/components/ui/IconChip';
import {
  SAMPLE_DEBTS,
  SAMPLE_EXTRA,
  SAMPLE_INCOME,
  SAMPLE_MINIMUM_PLAN,
  SAMPLE_PLAN,
  SAMPLE_REPAYMENT,
} from '@/constants/sampleFinance';
import { SITE_NAME } from '@/constants/site';
import { cn } from '@/lib/utils';
import { formatMillions, formatMonths, formatPercent } from '@/utils/format';

const MENU = [
  { icon: LayoutDashboard, label: 'Tổng quan' },
  { icon: CreditCard, label: 'Khoản nợ' },
  { icon: Route, label: 'Kế hoạch trả nợ' },
  { icon: Wallet, label: 'Chi tiêu và ví' },
  { icon: Sprout, label: 'Đầu tư' },
  { icon: MessageCircle, label: 'Trợ lý AI' },
  { icon: Settings, label: 'Cài đặt' },
];

const MONTHLY_PAYMENT = SAMPLE_REPAYMENT + SAMPLE_EXTRA;
const TOTAL_DEBT = SAMPLE_PLAN.balances[0];

const FIGURES = [
  { label: 'Tổng dư nợ', value: formatMillions(TOTAL_DEBT) },
  { label: 'Trả mỗi tháng', value: formatMillions(MONTHLY_PAYMENT) },
  { label: 'Nợ trên thu nhập', value: formatPercent((MONTHLY_PAYMENT / SAMPLE_INCOME) * 100) },
  { label: 'Hết nợ sau', value: formatMonths(SAMPLE_PLAN.months), highlight: true },
];

const CHART = { width: 520, top: 12, bottom: 180 };
const toX = (month: number) => (month / SAMPLE_MINIMUM_PLAN.months) * (CHART.width - 8);
const toLine = (balances: number[]) =>
  `M${balances
    .map((balance, month) => `${toX(month)} ${CHART.bottom - (balance / TOTAL_DEBT) * (CHART.bottom - CHART.top)}`)
    .join('L')}`;
const PLAN_LINE = toLine(SAMPLE_PLAN.balances);

/** A still of the app's overview screen, filled with the page's sample person. */
export default function DashboardPreview() {
  return (
    <div
      role="img"
      aria-label={`Màn hình tổng quan của ${SITE_NAME}: tổng dư nợ, kế hoạch trả nợ và danh sách khoản nợ`}
      data-tone="paper"
      className="grid overflow-hidden rounded-[20px] text-sm leading-normal shadow-[0_0_0_9px_rgb(255_255_255/0.2),0_50px_100px_-30px_rgb(10_22_66/0.65)] md:grid-cols-[13.25rem_1fr]"
    >
      <div className="border-line hidden border-r bg-[#f6f9ff] px-3.5 py-5.5 md:block">
        <p className="text-ink type-display mx-2 mb-5 flex items-center gap-2.5 text-lg">
          <LogoTile className="text-sm" />
          {SITE_NAME}
        </p>
        {MENU.map(({ icon: Icon, label }, index) => (
          <p
            key={label}
            className={cn(
              'flex items-center gap-2.5 rounded-[9px] px-3 py-2.5 font-medium',
              index === 0 && 'bg-cobalt text-white',
            )}
          >
            <Icon size={18} strokeWidth={1.75} />
            {label}
          </p>
        ))}
      </div>

      <div className="p-4.5 sm:px-6.5 sm:pt-6 sm:pb-7.5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-ink type-display text-[1.3rem]">Chào buổi sáng, Minh</p>
            <p>Bạn đang đi đúng kế hoạch trả nợ tháng này.</p>
          </div>
          <div className="flex items-center gap-2.5">
            <Bell size={20} strokeWidth={1.75} />
            <span className="grid size-8.5 place-items-center rounded-full bg-linear-140 from-[#ffd59a] to-[#f0a64a] font-semibold text-[#5b3500]">
              M
            </span>
          </div>
        </div>

        <div className="mt-4.5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {FIGURES.map(({ label, value, highlight }) => (
            <div
              key={label}
              className={cn(
                'rounded-[13px] px-4 py-3',
                highlight ? 'from-cobalt bg-linear-150 to-[#1c3b98] text-[#d5e0ff]' : 'border-line border',
              )}
            >
              {label}
              <p className={cn('type-display mt-0.5 text-[1.35rem]', highlight ? 'text-white' : 'text-ink')}>{value}</p>
            </div>
          ))}
        </div>

        <div className="mt-3.5 grid gap-3.5 lg:grid-cols-[1.55fr_1fr]">
          <div className="border-line rounded-[13px] border px-4.5 py-4">
            <p className="text-ink text-[0.9375rem] font-semibold">Dư nợ còn lại</p>
            <svg viewBox="0 0 520 190" className="mt-2.5 w-full" fill="none" strokeLinecap="round">
              <linearGradient id="dashboard-balance" x2="0" y2="1">
                <stop stopColor="var(--color-cobalt)" stopOpacity=".28" />
                <stop offset="1" stopColor="var(--color-cobalt)" stopOpacity="0" />
              </linearGradient>
              <path d="M0 12H520M0 68H520M0 124H520M0 180H520" stroke="var(--color-line)" />
              <path d={`${PLAN_LINE}L0 ${CHART.bottom}Z`} fill="url(#dashboard-balance)" />
              <path d={PLAN_LINE} stroke="var(--color-cobalt)" strokeWidth="3.5" strokeLinejoin="round" />
              <path d={toLine(SAMPLE_MINIMUM_PLAN.balances)} stroke="#9fb2e2" strokeWidth="2.5" strokeDasharray="2 8" />
            </svg>
            <div className="relative mt-1 h-5 text-xs">
              <span>Hôm nay</span>
              <span
                className="absolute -translate-x-1/2 whitespace-nowrap"
                style={{ left: `${(toX(SAMPLE_PLAN.months) / CHART.width) * 100}%` }}
              >
                {formatMonths(SAMPLE_PLAN.months)}
              </span>
              <span className="absolute right-0">{formatMonths(SAMPLE_MINIMUM_PLAN.months)}</span>
            </div>
            <p className="mt-1.5 flex flex-wrap gap-x-5 text-[0.8125rem]">
              <span className="flex items-center gap-2">
                <span className="bg-cobalt h-[3px] w-4.5" />
                Kế hoạch của bạn
              </span>
              <span className="flex items-center gap-2">
                <span className="w-4.5 border-t-[3px] border-dotted border-[#9fb2e2]" />
                Chỉ trả tối thiểu
              </span>
            </p>
          </div>

          <div className="border-line rounded-[13px] border px-4.5 py-4">
            <p className="text-ink text-[0.9375rem] font-semibold">Khoản nợ</p>
            {SAMPLE_DEBTS.map(({ name, balance, annualRate, dueDay, icon }) => (
              <div key={name} className="border-line flex items-center gap-2.5 border-b py-2.5 last:border-0 last:pb-0">
                <IconChip icon={icon} />
                <p>
                  <span className="text-ink block font-semibold">{name}</span>
                  {formatPercent(annualRate)} mỗi năm
                </p>
                <p className="ml-auto text-right">
                  <span className="text-ink block font-semibold">{formatMillions(balance)}</span>
                  Ngày {dueDay}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
