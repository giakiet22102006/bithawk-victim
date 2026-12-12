import { ArrowLeft } from 'lucide-react';
import { Link, Outlet, useLocation } from 'react-router';
import AuthScene from '@/components/auth/AuthScene';
import { PATHS } from '@/constants/site';
import { cn } from '@/lib/utils';

/** One scene behind both pages, so switching between them only changes the time of day. */
export default function AuthLayout() {
  const isLogin = useLocation().pathname === PATHS.login;
  return (
    <div
      data-tone="paper"
      className="relative grid min-h-dvh grid-rows-[auto_1fr] lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] lg:grid-rows-1"
    >
      <AuthScene mood={isLogin ? 'returning' : 'starting'} />
      <main className="relative -mt-7.5 flex rounded-t-[28px] bg-white px-5 pt-8.5 pb-10 lg:mt-0 lg:rounded-none lg:px-10 lg:py-20 short:py-15">
        <div className="mx-auto w-full max-w-102.5 lg:my-auto">
          <Outlet />
        </div>
      </main>
      <Link
        to={PATHS.home}
        className={cn(
          'lg:text-body lg:hover:text-ink short:top-4 absolute top-4 right-5 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-medium transition-colors lg:top-8 lg:right-10 lg:text-base',
          isLogin ? 'text-white' : 'text-night',
        )}
      >
        <ArrowLeft size={18} aria-hidden />
        Về trang chủ
      </Link>
    </div>
  );
}
