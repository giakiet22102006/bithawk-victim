import { NavLink } from 'react-router';
import { cn } from '@/lib/utils';
import { NAV_ITEMS } from './navItems';

/** Bottom navigation for phones and tablets. */
export default function TabBar() {
  return (
    <nav
      aria-label="Điều hướng chính"
      data-tone="paper"
      className="border-line fixed inset-x-0 bottom-0 z-10 grid auto-cols-fr grid-flow-col border-t px-1.5 pt-1.5 pb-[calc(0.5rem+env(safe-area-inset-bottom))] lg:hidden"
    >
      {NAV_ITEMS.map(({ icon: Icon, label, href }) => (
        <NavLink
          key={href}
          to={href}
          className={({ isActive }) =>
            cn(
              'flex flex-col items-center gap-0.75 rounded-[10px] pt-2 pb-1 text-xs',
              isActive ? 'text-cobalt font-semibold' : 'font-medium',
            )
          }
        >
          <Icon size={22} strokeWidth={1.75} aria-hidden />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
