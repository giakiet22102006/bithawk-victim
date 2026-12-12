import { Link } from 'react-router';
import { PATHS, SITE_NAME } from '@/constants/site';

export default function Logo() {
  return (
    <Link
      to={PATHS.home}
      className="text-ink inline-flex min-h-11 items-center gap-2.5 text-lg font-semibold tracking-tight"
    >
      <img src="/favicon.svg" alt="" width={28} height={28} />
      {SITE_NAME}
    </Link>
  );
}
