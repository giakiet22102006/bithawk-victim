import { Outlet } from 'react-router';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import { useScrollToLocation } from '@/hooks/useScrollToLocation';

export default function MainLayout() {
  useScrollToLocation();

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#noi-dung"
        className="bg-cobalt rounded-control sr-only z-30 text-white focus:px-4! focus:py-3! focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Bỏ qua điều hướng
      </a>
      <Header />
      <main id="noi-dung" tabIndex={-1} className="flex-1 outline-none">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
