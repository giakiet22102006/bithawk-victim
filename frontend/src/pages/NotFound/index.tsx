import ButtonLink from '@/components/ui/ButtonLink';
import Container from '@/components/ui/Container';
import { PATHS } from '@/constants/site';

export default function NotFound() {
  return (
    <Container className="py-24 sm:py-32">
      <h1 className="text-3xl tracking-tight sm:text-4xl">Trang này chưa có nội dung</h1>
      <p className="mt-4 max-w-prose text-lg">
        Đường dẫn không đúng hoặc tính năng đang được xây dựng. Bạn có thể quay về trang chủ để xem các công cụ đang
        hoạt động.
      </p>
      <ButtonLink to={PATHS.home} className="mt-8">
        Về trang chủ
      </ButtonLink>
    </Container>
  );
}
