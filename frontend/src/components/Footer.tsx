import { Link } from 'react-router';
import { NAV_LINKS, SITE_NAME } from '@/constants/site';
import Logo from './Logo';
import Container from './ui/Container';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="border-line border-t py-12 text-sm">
      <Container>
        <div className="flex flex-col justify-between gap-8 md:flex-row">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-2">Quản lý nợ, chi tiêu và đầu tư cá nhân trên cùng một bộ số liệu.</p>
          </div>
          <nav aria-label="Điều hướng cuối trang" className="grid grid-cols-2 gap-x-12 md:pt-1">
            {NAV_LINKS.map(({ label, href }) => (
              <Link key={href} to={href} className="hover:text-ink py-3 transition-colors duration-200">
                {label}
              </Link>
            ))}
          </nav>
        </div>
        <p className="border-line mt-10 border-t pt-6">
          © {CURRENT_YEAR} {SITE_NAME}. Nội dung và số liệu minh hoạ trên trang chỉ để tham khảo, không phải lời khuyên
          đầu tư.
        </p>
      </Container>
    </footer>
  );
}
