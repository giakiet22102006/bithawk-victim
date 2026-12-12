import { Link } from 'react-router';
import { PATHS, SITE_NAME } from '@/constants/site';
import LogoTile from './LogoTile';

export default function Logo() {
  return (
    <Link to={PATHS.home} className="text-ink type-display inline-flex min-h-11 items-center gap-2.5 text-[1.35rem]">
      <LogoTile className="text-[1.0625rem]" />
      {SITE_NAME}
    </Link>
  );
}
