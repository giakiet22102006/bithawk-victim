import Hawk from '@/components/Hawk';
import Ridges from '@/components/Ridges';
import ButtonLink from '@/components/ui/ButtonLink';
import Container from '@/components/ui/Container';
import InView from '@/components/ui/InView';
import SectionTitle from '@/components/ui/SectionTitle';
import { DAY_FAR, DAY_FOOTHILLS } from '@/constants/scenery';
import { PATHS } from '@/constants/site';

export default function CallToAction() {
  return (
    <section
      data-tone="paper"
      className="sky-day relative isolate overflow-hidden pt-20 pb-76 text-center sm:pt-32 sm:pb-[max(25rem,28vw)]"
    >
      <Ridges {...DAY_FAR} className="-z-10 min-h-110 -translate-y-10" />
      <Container>
        <Hawk
          shade="blue"
          className="animate-bob mx-auto mb-8.5 w-52 -rotate-12 drop-shadow-[0_26px_26px_rgb(17_35_90/0.3)]"
        />
        <InView className="rise">
          <SectionTitle className="text-4xl sm:text-6xl xl:text-[4.5rem]">Ngày hết nợ gần hơn bạn nghĩ</SectionTitle>
          <p className="mt-5 mb-9 text-lg text-[#2b3a69]">Nhập khoản nợ đầu tiên để thấy ngày đó trên lịch.</p>
          <ButtonLink to={PATHS.register}>Tạo tài khoản</ButtonLink>
        </InView>
      </Container>
      <Ridges {...DAY_FOOTHILLS} className="-z-10 min-h-62" />
    </section>
  );
}
