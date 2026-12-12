import { ArrowUp } from 'lucide-react';
import { Link } from 'react-router';
import { FOOTER_GROUPS, SITE_NAME } from '@/constants/site';
import Logo from './Logo';
import Container from './ui/Container';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer data-tone="night" className="pt-16 pb-8 text-[0.9375rem] sm:pt-20">
      <Container>
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[19rem_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm">
              Giúp bạn biết lãi thật của từng khoản nợ, lập kế hoạch trả hết và quản lý chi tiêu, đầu tư trên cùng một
              bộ số liệu.
            </p>
          </div>
          <nav aria-label="Điều hướng cuối trang" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4">
            {FOOTER_GROUPS.map(({ title, links }) => (
              <div key={title}>
                <h2 className="text-base">{title}</h2>
                <ul className="mt-2">
                  {links.map(({ label, href }) => (
                    <li key={href}>
                      <Link to={href} className="hover:text-ink inline-block py-2 transition-colors duration-200">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="border-line mt-14 border-t pt-8 text-sm">
          <p className="max-w-[90ch]">
            {SITE_NAME} là công cụ lập kế hoạch tài chính cá nhân. {SITE_NAME} không cho vay, không giữ tiền và không
            thu hộ nợ. Kết quả tính toán và số liệu minh hoạ chỉ để tham khảo, không thay thế lời khuyên của chuyên gia
            tài chính.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-2">
            <p>
              © {CURRENT_YEAR} {SITE_NAME}
            </p>
            <button
              type="button"
              onClick={() => window.scrollTo(0, 0)}
              className="hover:text-ink inline-flex min-h-11 cursor-pointer items-center gap-2 transition-colors duration-200"
            >
              <ArrowUp size={18} aria-hidden />
              Lên đầu trang
            </button>
          </div>
        </div>
      </Container>
    </footer>
  );
}
