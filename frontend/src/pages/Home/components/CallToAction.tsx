import ButtonLink from '@/components/ui/ButtonLink';
import Container from '@/components/ui/Container';
import { PATHS } from '@/constants/site';

export default function CallToAction() {
  return (
    <section className="bg-accent py-14 text-white sm:py-16">
      <Container className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-[1.75rem] leading-tight tracking-tight text-white sm:text-3xl">
            Bắt đầu từ khoản nợ khiến bạn lo nhất
          </h2>
          <p className="mt-3 text-lg">Nhập một khoản nợ để xem lãi thực và thời gian tất toán.</p>
        </div>
        <ButtonLink to={PATHS.register} variant="inverse">
          Tạo tài khoản
        </ButtonLink>
      </Container>
    </section>
  );
}
