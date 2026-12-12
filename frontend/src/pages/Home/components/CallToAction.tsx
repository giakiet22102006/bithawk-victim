import HawkMark from '@/components/HawkMark';
import ButtonLink from '@/components/ui/ButtonLink';
import Container from '@/components/ui/Container';
import InView from '@/components/ui/InView';
import SectionTitle from '@/components/ui/SectionTitle';
import { PATHS } from '@/constants/site';

export default function CallToAction() {
  return (
    <section data-tone="cobalt" className="relative isolate overflow-hidden">
      <HawkMark className="absolute top-1/2 -right-28 -z-10 w-[30rem] -translate-y-1/2 text-white/5 lg:text-white/10 lg:right-0 lg:w-[42rem]" />
      <Container className="py-24 sm:py-32">
        <InView className="rise max-w-2xl">
          <SectionTitle>Bắt đầu từ khoản nợ khiến bạn lo nhất</SectionTitle>
          <p className="mt-5 max-w-xl text-lg">Nhập một khoản nợ để xem lãi thực và thời gian tất toán.</p>
          <ButtonLink to={PATHS.register} className="mt-9">
            Tạo tài khoản
          </ButtonLink>
        </InView>
      </Container>
    </section>
  );
}
