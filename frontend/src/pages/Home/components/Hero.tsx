import { BellRing, PiggyBank } from 'lucide-react';
import Hawk from '@/components/Hawk';
import Ridges from '@/components/Ridges';
import StartLink from '@/components/StartLink';
import Stars from '@/components/Stars';
import ButtonLink from '@/components/ui/ButtonLink';
import Container from '@/components/ui/Container';
import { SAMPLE_EXTRA, SAMPLE_SAVED_INTEREST } from '@/constants/sampleFinance';
import { DAWN_FAR, DAWN_MIDDLE, NIGHT_FOOTHILLS } from '@/constants/scenery';
import { SITE_NAME } from '@/constants/site';
import { formatMillions } from '@/utils/format';
import DashboardPreview from './DashboardPreview';
import FloatingNote from './FloatingNote';
import { NEXT_DUE } from './nextDue';

export default function Hero() {
  return (
    <section data-tone="night" className="sky-dawn relative isolate -mt-19 overflow-hidden pt-28 sm:pt-36">
      <Stars />
      <Ridges {...DAWN_FAR} className="-z-10 min-h-[33.75rem] -translate-y-15" />
      <Ridges {...DAWN_MIDDLE} className="-z-10 min-h-[32.5rem] translate-y-10" />
      <Hawk
        shade="light"
        className="animate-soar absolute top-32 right-[max(3vw,calc(50%-43rem))] hidden w-44 -rotate-16 drop-shadow-[0_24px_30px_rgb(5_10_35/0.35)] xl:block"
      />

      <Container className="text-center">
        <h1 className="type-display text-[clamp(2.5rem,6vw,5.25rem)] leading-[1.12]">
          <span className="block">Nhìn thấu khoản nợ.</span>
          <span className="block">Tự do sớm hơn.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-[#d3dffb] sm:text-[1.1875rem]">
          {SITE_NAME} tính lãi thật của từng khoản vay, lập kế hoạch trả nợ và nhắc bạn trước mỗi kỳ hạn. Tất cả trên
          cùng một bộ số liệu.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3.5">
          <StartLink />
          <ButtonLink
            to="/#lai-that"
            variant="secondary"
            className="border-white/35 bg-white/6 hover:border-white/35 hover:bg-white/14"
          >
            Tính thử lãi thật
          </ButtonLink>
        </div>
      </Container>

      <div className="relative mx-auto mt-14 w-[min(70rem,100%-2.5rem)] pb-28 sm:pb-[max(9.75rem,11vw)]">
        <DashboardPreview />
        <FloatingNote
          icon={BellRing}
          tone="warm"
          title={`${NEXT_DUE.name} đến hạn sau 3 ngày`}
          note={`Trả ít nhất ${formatMillions(NEXT_DUE.minPayment)}`}
          className="top-[22.4rem] -left-28"
        />
        <FloatingNote
          icon={PiggyBank}
          title={`Bớt ${formatMillions(SAMPLE_SAVED_INTEREST)} tiền lãi`}
          note={`khi trả thêm ${formatMillions(SAMPLE_EXTRA)} mỗi tháng`}
          className="top-[26.2rem] -right-26 [animation-delay:-3s]"
        />
      </div>

      <Ridges {...NIGHT_FOOTHILLS} />
    </section>
  );
}
