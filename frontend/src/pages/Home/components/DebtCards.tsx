import InView from '@/components/ui/InView';
import { SAMPLE_DEBTS } from '@/constants/sampleFinance';
import { cn } from '@/lib/utils';
import { formatMillions, formatPercent } from '@/utils/format';

const [CREDIT_CARD, LOAN, PAY_LATER] = SAMPLE_DEBTS;

/** Back to front. On phones the cards stack like a wallet, from `sm` they fan out. */
const CARDS = [
  {
    debt: LOAN,
    className:
      'bottom-32 bg-linear-140 from-[#3d68e0] to-[#1d3d9d] text-white sm:bottom-8.5 sm:group-data-[in-view=true]:translate-x-[calc(-50%-var(--fan))] sm:group-data-[in-view=true]:translate-y-3.5 sm:group-data-[in-view=true]:-rotate-9',
  },
  {
    debt: PAY_LATER,
    className:
      'text-night bottom-16 bg-linear-140 from-[#cfdcfb] to-[#9db7f3] sm:bottom-8.5 sm:group-data-[in-view=true]:translate-x-[calc(-50%+var(--fan))] sm:group-data-[in-view=true]:translate-y-3.5 sm:group-data-[in-view=true]:rotate-9',
    /* Only its right half shows once the cards fan out. */
    isRightAligned: true,
  },
  {
    debt: CREDIT_CARD,
    className:
      'to-night bottom-0 bg-linear-140 from-[#1b2d68] text-white sm:bottom-8.5 sm:group-data-[in-view=true]:-translate-y-4.5',
    hasChip: true,
  },
];

export default function DebtCards() {
  return (
    <InView
      threshold={0.4}
      className="group relative mt-6 h-74 sm:mt-auto sm:h-76 sm:pt-6 [--fan:11rem] lg:[--fan:8.6rem] xl:[--fan:11rem]"
    >
      {CARDS.map(({ debt: { name, balance, annualRate, dueDay, icon: Icon }, className, hasChip, isRightAligned }) => (
        <div
          key={name}
          className={cn(
            'ease-glide absolute left-1/2 flex h-41 w-full -translate-x-1/2 flex-col justify-between rounded-[18px] px-5 py-4.5 text-sm leading-snug shadow-[0_22px_44px_-14px_rgb(11_20_51/0.55)] transition duration-700 sm:h-49 sm:w-78 lg:h-41 lg:w-62 xl:h-49 xl:w-78',
            className,
          )}
        >
          <p
            className={cn(
              'flex items-center justify-between text-base font-semibold',
              isRightAligned && 'sm:justify-end',
            )}
          >
            {name}
            {hasChip ? (
              <span className="h-7 w-9.5 rounded-md bg-linear-135 from-[#ffe0a6] to-[#e0a24a]" />
            ) : (
              <Icon size={22} strokeWidth={1.75} aria-hidden className="sm:hidden" />
            )}
          </p>
          <p className={cn('flex items-end justify-between', isRightAligned && 'sm:justify-end sm:text-right')}>
            <span>
              <span className="type-display block text-[1.65rem]">{formatMillions(balance)}</span>
              {formatPercent(annualRate)} mỗi năm
            </span>
            <span className={cn(!hasChip && 'sm:hidden')}>Ngày {dueDay}</span>
          </p>
        </div>
      ))}
    </InView>
  );
}
