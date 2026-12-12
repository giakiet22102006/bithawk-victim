import { ChevronDown, House, LogOut, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import Avatar from '@/components/ui/Avatar';
import { PATHS } from '@/constants/site';
import { useLogout, useUser } from '@/hooks/useAuth';
import { useIntro } from '@/hooks/useIntro';
import { useSubmit } from '@/hooks/useSubmit';
import { getGivenName } from '@/utils/authRules';
import HeaderMenu from './HeaderMenu';

const ITEM = 'hover:bg-ice text-ink flex w-full cursor-pointer items-center gap-2.75 rounded-xl p-2.5 font-semibold';

export default function AccountMenu() {
  const user = useUser();
  const logout = useLogout();
  const navigate = useNavigate();
  const { replay } = useIntro();
  const { isSending, failure, submit } = useSubmit();
  if (!user) return null;
  const initial = getGivenName(user.name).charAt(0);

  return (
    <HeaderMenu
      label="Tài khoản"
      className="flex items-center gap-2.25 rounded-full p-0.75 lg:pr-2"
      trigger={
        <>
          <Avatar initial={initial} />
          <span className="text-ink text-[0.9375rem] font-semibold max-lg:hidden">
            {user.name.trim().split(/\s+/).slice(-2).join(' ')}
          </span>
          <ChevronDown size={16} aria-hidden className="max-lg:hidden" />
        </>
      }
    >
      <div className="flex items-center gap-2.75 p-2.5">
        <Avatar initial={initial} />
        <p className="min-w-0 leading-snug break-words">
          <span className="text-ink block text-[0.9063rem] font-semibold">{user.name}</span>
          <span className="text-[0.8125rem]">{user.email}</span>
        </p>
      </div>
      <div className="border-line mx-1 my-1.5 border-t" />
      <button
        type="button"
        data-close
        className={ITEM}
        onClick={() => {
          navigate(PATHS.dashboard);
          replay();
        }}
      >
        <Sparkles size={18} strokeWidth={1.75} aria-hidden />
        Xem lại màn chào
      </button>
      <Link to={PATHS.home} className={ITEM}>
        <House size={18} strokeWidth={1.75} aria-hidden />
        Về trang chủ
      </Link>
      <button type="button" className={ITEM} disabled={isSending} onClick={() => submit(logout)}>
        <LogOut size={18} strokeWidth={1.75} aria-hidden />
        {isSending ? 'Đang đăng xuất' : 'Đăng xuất'}
      </button>
      {failure && (
        <p role="alert" className="text-danger px-2.5 py-1.5 text-sm">
          {failure}
        </p>
      )}
    </HeaderMenu>
  );
}
