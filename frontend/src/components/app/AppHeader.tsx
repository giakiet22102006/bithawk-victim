import { Link, useLocation } from 'react-router';
import Logo from '@/components/Logo';
import { PATHS } from '@/constants/site';
import { useUser } from '@/hooks/useAuth';
import { useDebts } from '@/hooks/useDebts';
import { usePreferences } from '@/hooks/usePreferences';
import { useToday } from '@/hooks/useToday';
import { cn } from '@/lib/utils';
import { getMonthItems } from '@/utils/debts';
import { describeDue, getDueTone } from '@/utils/dueText';
import { formatAmount } from '@/utils/format';
import AccountMenu from './AccountMenu';
import DueMenu from './DueMenu';
import { NAV_ITEMS } from './navItems';

const CHIPS = { sky: 'bg-sky text-[#1d3d9d]', warm: 'bg-[#fff4df] text-[#6b4000]', red: 'bg-[#fdeeec] text-[#8c1d17]' };

export default function AppHeader() {
  const user = useUser();
  const debts = useDebts();
  const today = useToday();
  const { pathname } = useLocation();
  /* The colours below depend on them, so follow a change made on the settings page. */
  usePreferences();
  const title = NAV_ITEMS.find(({ href }) => pathname.startsWith(href))?.label;
  const toPay = debts ? getMonthItems(debts, user?.extraPayment ?? 0, today).filter(({ due }) => !due.isPaid) : [];
  const next = toPay[0];

  return (
    <header
      data-tone="paper"
      className="border-line animate-enter-drop sticky top-0 z-15 border-b bg-white/86 backdrop-blur-lg"
    >
      <div className="mx-auto flex h-15 max-w-[80rem] items-center gap-3.5 px-4 sm:px-6 lg:h-16 lg:px-10">
        <div className="lg:hidden">
          <Logo />
        </div>
        <p className="flex items-center gap-2.25 font-semibold max-lg:hidden">
          <span className="font-medium text-[#6b789f]">Trang của bạn</span>
          <span aria-hidden className="bg-line h-4 w-px" />
          <span className="text-ink">{title}</span>
        </p>
        <div className="ml-auto flex items-center gap-2.5">
          {next && (
            <Link
              to={`${PATHS.debts}/${next.debt.id}`}
              className={cn(
                'animate-enter-pop flex min-h-9.5 items-center gap-2.25 rounded-[11px] px-3.5 text-sm font-medium [animation-delay:1300ms] max-[73.75rem]:hidden',
                CHIPS[getDueTone(next.due)],
              )}
            >
              <span aria-hidden className="size-2 animate-pulse rounded-full bg-current" />
              {next.debt.name}: {describeDue(next.due).split(',')[0].toLowerCase()}, {formatAmount(next.amount)}
            </Link>
          )}
          <DueMenu items={toPay} />
          <AccountMenu />
        </div>
      </div>
    </header>
  );
}
