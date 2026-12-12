import ButtonLink from '@/components/ui/ButtonLink';
import Container from '@/components/ui/Container';
import { PATHS } from '@/constants/site';

export default function NotFound() {
  return (
    <section data-tone="ice" className="flex h-full items-center">
      <Container className="py-24 sm:py-32">
        <h1 className="type-display text-4xl leading-[1.18] sm:text-6xl sm:leading-[1.15]">
          Trang này chưa có nội dung
        </h1>
        <p className="mt-6 max-w-prose text-lg">
          Đường dẫn không đúng hoặc tính năng đang được xây dựng. Bạn có thể quay về trang chủ để xem các công cụ đang
          hoạt động.
        </p>
        <ButtonLink to={PATHS.home} className="mt-9">
          Về trang chủ
        </ButtonLink>
      </Container>
    </section>
  );
}
