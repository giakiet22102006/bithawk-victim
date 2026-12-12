import { NavLink } from 'react-router';
import Logo from '@/components/Logo';
import { cn } from '@/lib/utils';
import { NAV_ITEMS } from './navItems';

/** Desktop navigation. Phones use TabBar. */
export default function SideNav() {
  return (
    <div data-tone="paper" className="border-line sticky top-0 hidden h-dvh flex-col border-r px-4 pt-5 pb-4.5 lg:flex">
      <div className="px-2">
        <Logo />
      </div>
      <nav aria-label="Điều hướng chính" className="mt-6 space-y-1">
        {NAV_ITEMS.map(({ icon: Icon, label, href }) => (
          <NavLink
            key={href}
            to={href}
            className={({ isActive }) =>
              cn(
                'flex min-h-11.5 items-center gap-3 rounded-[11px] px-3.5 font-medium transition-colors',
                isActive ? 'bg-cobalt text-white' : 'hover:bg-ice hover:text-ink',
              )
            }
          >
            <Icon size={20} strokeWidth={1.75} aria-hidden />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
