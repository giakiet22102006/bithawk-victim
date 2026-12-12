import { ShieldCheck } from 'lucide-react';
import { Link } from 'react-router';
import Hawk from '@/components/Hawk';
import Logo from '@/components/Logo';
import { PATHS, SITE_NAME, SITE_SLOGAN } from '@/constants/site';

const LINKS = [
  { label: 'Trang chủ', href: PATHS.home },
  { label: 'Tính thử lãi thật', href: '/#lai-that' },
  { label: 'Hỏi đáp', href: '/#hoi-dap' },
];

const CURRENT_YEAR = new Date().getFullYear();

/** The signed-in app's footer: the landing page's night, at a smaller size. */
export default function AppFooter() {
  return (
    <footer data-tone="night" className="relative isolate mt-8.5 overflow-hidden text-sm">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(520px_260px_at_92%_0,#22409a,transparent)]"
      />
      <svg viewBox="0 0 1600 34" preserveAspectRatio="none" aria-hidden className="bg-ice block h-8.5 w-full">
        <path
          fill="#a9c1f6"
          opacity=".6"
          d="M0 34V24L90 12 170 22 284 4 372 20 470 10 590 26 700 2 812 18 920 8 1050 24 1150 6 1262 20 1380 3 1484 18 1600 8V34Z"
        />
        <path
          className="fill-night"
          d="M0 34V30L110 20 230 30 330 16 452 28 560 18 668 32 790 14 900 27 1018 17 1130 31 1250 15 1370 28 1470 18 1600 26V34Z"
        />
      </svg>
      <Hawk shade="light" className="absolute -right-8 -bottom-9 -z-10 w-60 -rotate-12 opacity-7" />

      {/* Room for the tab bar below on small screens. */}
      <div className="mx-auto max-w-[80rem] px-4 pt-5 pb-24 sm:px-6 lg:px-10 lg:pt-5.5 lg:pb-6">
        <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-5">
          <div>
            <Logo />
            <p className="mt-1 text-[#d3dffb]">{SITE_SLOGAN}</p>
          </div>
          <nav aria-label="Liên kết cuối trang" className="flex flex-wrap gap-x-6.5 gap-y-1">
            {LINKS.map(({ label, href }) => (
              <Link key={href} to={href} className="py-1.75 text-[#d3dffb] underline-offset-4 hover:underline">
                {label}
              </Link>
            ))}
          </nav>
          <p className="text-ink flex items-center gap-2.25 rounded-xl bg-white/8 px-3.5 py-2.25">
            <ShieldCheck size={18} aria-hidden className="shrink-0" />
            Không hỏi mật khẩu ngân hàng hay mã OTP
          </p>
        </div>
        <div className="border-line mt-5 flex flex-wrap justify-between gap-x-7.5 gap-y-2 border-t pt-4 text-[0.8125rem]">
          <p>Kết quả tính toán chỉ để tham khảo, không thay thế lời khuyên của chuyên gia tài chính.</p>
          <p>
            © {CURRENT_YEAR} {SITE_NAME}
          </p>
        </div>
      </div>
    </footer>
  );
}
