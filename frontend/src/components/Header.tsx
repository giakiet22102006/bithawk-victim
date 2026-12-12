import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { NAV_LINKS, PATHS } from '@/constants/site';
import { cn } from '@/lib/utils';
import AccountMenu from './AccountMenu';
import Logo from './Logo';
import Container from './ui/Container';

export default function Header() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const { pathname } = useLocation();
  const [atTop, setAtTop] = useState(true);
  useEffect(() => {
    const onScroll = () => setAtTop(window.scrollY < 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  /* The home hero reaches up behind the header, so let its sky show until the page scrolls. */
  const overSky = pathname === PATHS.home && atTop && !open;

  return (
    <header
      data-tone="night"
      className={cn('sticky top-0 z-20 transition-colors duration-300', overSky && 'bg-transparent')}
      onKeyDown={(event) => event.key === 'Escape' && close()}
    >
      <Container className="flex h-19 items-center justify-between gap-6">
        <Logo />
        <nav aria-label="Điều hướng chính" className="hidden gap-8 xl:flex">
          {NAV_LINKS.map(({ label, href }) => (
            <Link
              key={href}
              to={href}
              className="hover:text-ink py-2.5 text-[0.9375rem] transition-colors duration-200"
            >
              {label}
            </Link>
          ))}
        </nav>
        <AccountMenu className="hidden items-center gap-3 xl:flex" />
        <button
          type="button"
          className="text-ink -mr-2.5 grid size-11 cursor-pointer place-items-center xl:hidden"
          aria-label={open ? 'Đóng menu' : 'Mở menu'}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </Container>

      <div id="mobile-menu" hidden={!open} className="border-line bg-canvas absolute inset-x-0 border-y xl:hidden">
        <Container className="py-4">
          <nav aria-label="Điều hướng trên di động" className="flex flex-col">
            {NAV_LINKS.map(({ label, href }) => (
              <Link key={href} to={href} className="text-ink py-3" onClick={close}>
                {label}
              </Link>
            ))}
          </nav>
          <AccountMenu className="mt-3 grid grid-cols-2 items-center gap-3" onNavigate={close} />
        </Container>
      </div>
    </header>
  );
}
