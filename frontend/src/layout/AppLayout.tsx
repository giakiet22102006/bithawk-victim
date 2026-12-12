import { Suspense, useState } from 'react';
import { Navigate, Outlet } from 'react-router';
import AppFooter from '@/components/app/AppFooter';
import AppHeader from '@/components/app/AppHeader';
import SideNav from '@/components/app/SideNav';
import SplashScreen from '@/components/app/SplashScreen';
import TabBar from '@/components/app/TabBar';
import ToastProvider from '@/components/app/ToastProvider';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import { PATHS } from '@/constants/site';
import { useUser } from '@/hooks/useAuth';
import { useDebts, useLoadDebts } from '@/hooks/useDebts';
import { IntroContext } from '@/hooks/useIntro';
import { useScrollToLocation } from '@/hooks/useScrollToLocation';
import { useSplash } from '@/hooks/useSplash';
import type { AuthUser } from '@/types/auth';
import { getGivenName } from '@/utils/authRules';

const LOADING = (
  <p role="status" className="py-10">
    Đang tải dữ liệu của bạn
  </p>
);

function Workspace({ user }: { user: AuthUser }) {
  const splash = useSplash(user.id);
  /* A replayed splash also replays the page's entrance, by mounting it afresh. */
  const [run, setRun] = useState(0);
  const isCovered = splash.phase === 'shown';
  const replay = () => {
    setRun(run + 1);
    splash.replay();
  };
  const debts = useDebts();
  const { failure, reload } = useLoadDebts();
  useScrollToLocation();

  return (
    <IntroContext value={{ isCovered, replay }}>
      <ToastProvider>
        <div data-tone="ice" className="min-h-dvh lg:grid lg:grid-cols-[15.75rem_minmax(0,1fr)]">
          <SideNav />
          <div key={run} data-covered={isCovered} className="flex min-h-dvh min-w-0 flex-col">
            <AppHeader />
            <main className="mx-auto w-full max-w-[80rem] flex-1 px-4 pt-4.5 pb-4 sm:px-6 lg:px-10 lg:pt-7.5 lg:pb-8">
              {debts ? (
                <Suspense fallback={LOADING}>
                  <Outlet />
                </Suspense>
              ) : failure ? (
                <div className="max-w-lg">
                  <Alert title={failure} />
                  <Button className="mt-5" onClick={reload}>
                    Thử lại
                  </Button>
                </div>
              ) : (
                LOADING
              )}
            </main>
            <AppFooter />
          </div>
          <TabBar />
        </div>
      </ToastProvider>
      {splash.phase !== 'gone' && (
        <SplashScreen name={getGivenName(user.name)} isLeaving={splash.phase === 'leaving'} onLeave={splash.leave} />
      )}
    </IntroContext>
  );
}

/** Frame of the signed-in app. Guests are sent to sign in. */
export default function AppLayout() {
  const user = useUser();
  if (user === undefined) return <div data-tone="ice" className="min-h-dvh" />;
  return user ? <Workspace key={user.id} user={user} /> : <Navigate to={PATHS.login} replace />;
}
