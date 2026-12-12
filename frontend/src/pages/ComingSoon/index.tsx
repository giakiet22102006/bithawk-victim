import { useLocation } from 'react-router';
import { NAV_ITEMS } from '@/components/app/navItems';
import PageHeader from '@/components/app/PageHeader';
import Hawk from '@/components/Hawk';
import ButtonLink from '@/components/ui/ButtonLink';
import Card from '@/components/ui/Card';
import { PATHS } from '@/constants/site';

/** Holds the place of a menu entry whose page is not built yet. */
export default function ComingSoon() {
  const { pathname } = useLocation();
  const title = NAV_ITEMS.find(({ href }) => href === pathname)?.label ?? '';

  return (
    <>
      <PageHeader title={title} subtitle="Trang này đang được hoàn thiện." />
      <Card className="animate-enter-rise py-14 text-center [animation-delay:80ms]">
        <Hawk shade="blue" className="mx-auto w-28" />
        <h2 className="type-display mt-5 text-xl">Sắp có ở đây</h2>
        <p className="mx-auto mt-2 max-w-md">
          Trong lúc chờ, bạn vẫn theo dõi được dư nợ, ngày hết nợ và kỳ sắp đến hạn ở Tổng quan.
        </p>
        <ButtonLink to={PATHS.dashboard} className="mt-6">
          Về Tổng quan
        </ButtonLink>
      </Card>
    </>
  );
}
