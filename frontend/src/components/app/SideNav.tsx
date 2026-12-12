import { LogOut } from 'lucide-react';
import { NavLink } from 'react-router';
import Logo from '@/components/Logo';
import Avatar from '@/components/ui/Avatar';
import { useLogout, useUser } from '@/hooks/useAuth';
import { useSubmit } from '@/hooks/useSubmit';
import { cn } from '@/lib/utils';
import { getGivenName } from '@/utils/authRules';
import { NAV_ITEMS } from './navItems';

/** Desktop navigation. Phones use TabBar. */
export default function SideNav() {
  const name = useUser()?.name ?? '';
  const logout = useLogout();
  const { failure, submit } = useSubmit();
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
      {failure && (
        <p role="alert" className="text-danger mt-auto px-2 pb-3 text-sm">
          {failure}
        </p>
      )}
      <div className={cn('border-line flex items-center gap-2.5 border-t pt-4 pl-1', !failure && 'mt-auto')}>
        <Avatar initial={getGivenName(name).charAt(0)} />
        <p className="text-ink min-w-0 flex-1 text-[0.9375rem] leading-snug font-semibold break-words">{name}</p>
        <button
          type="button"
          aria-label="Đăng xuất"
          title="Đăng xuất"
          onClick={() => submit(logout)}
          className="hover:bg-ice hover:text-ink grid size-11 shrink-0 cursor-pointer place-items-center rounded-[11px] transition-colors"
        >
          <LogOut size={19} strokeWidth={1.75} aria-hidden />
        </button>
      </div>
    </div>
  );
}
