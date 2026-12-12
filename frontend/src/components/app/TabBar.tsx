import { Ellipsis } from 'lucide-react';
import { useRef } from 'react';
import { NavLink, useLocation } from 'react-router';
import { cn } from '@/lib/utils';
import { NAV_ITEMS } from './navItems';

const TABS = NAV_ITEMS.filter(({ isTab }) => isTab);
const MORE = NAV_ITEMS.filter(({ isTab }) => !isTab);

const tabClass = (isActive: boolean) =>
  cn(
    'flex cursor-pointer flex-col items-center gap-0.75 rounded-[10px] pt-2 pb-1 text-xs',
    isActive ? 'text-cobalt font-semibold' : 'font-medium',
  );

/** Bottom navigation for phones and tablets. */
export default function TabBar() {
  const { pathname } = useLocation();
  const sheet = useRef<HTMLDivElement>(null);
  const isUnderMore = MORE.some(({ href }) => pathname.startsWith(href));

  return (
    <nav
      aria-label="Điều hướng chính"
      data-tone="paper"
      className="border-line fixed inset-x-0 bottom-0 z-10 grid auto-cols-fr grid-flow-col border-t px-1.5 pt-1.5 pb-[calc(0.5rem+env(safe-area-inset-bottom))] lg:hidden"
    >
      {TABS.map(({ icon: Icon, label, shortLabel, href }) => (
        <NavLink key={href} to={href} className={({ isActive }) => tabClass(isActive)}>
          <Icon size={22} strokeWidth={1.75} aria-hidden />
          {shortLabel ?? label}
        </NavLink>
      ))}
      <button type="button" popoverTarget="more-menu" className={tabClass(isUnderMore)}>
        <Ellipsis size={22} strokeWidth={1.75} aria-hidden />
        Thêm
      </button>
      <div
        ref={sheet}
        id="more-menu"
        popover="auto"
        data-tone="paper"
        className="open:animate-sheet fixed inset-x-0 top-auto bottom-0 m-0 w-full max-w-none rounded-t-[22px] border-0 px-3 pt-2.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))] shadow-[0_-20px_60px_-20px_rgb(11_20_51/0.4)] backdrop:bg-[rgb(8_15_42/0.5)]"
      >
        <p className="text-ink px-2.5 py-2 font-semibold">Thêm</p>
        {MORE.map(({ icon: Icon, label, href }) => (
          <NavLink
            key={href}
            to={href}
            onClick={() => sheet.current?.hidePopover()}
            className={({ isActive }) =>
              cn(
                'flex min-h-13 items-center gap-3.25 rounded-[13px] px-3 font-medium',
                isActive ? 'bg-ice text-cobalt' : 'text-ink hover:bg-ice',
              )
            }
          >
            <Icon size={22} strokeWidth={1.75} aria-hidden />
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
