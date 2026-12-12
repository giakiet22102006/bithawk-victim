import ColumnField from '@/components/ColumnField';
import ButtonLink from '@/components/ui/ButtonLink';
import Container from '@/components/ui/Container';
import InView from '@/components/ui/InView';
import SectionTitle from '@/components/ui/SectionTitle';
import { SAMPLE_DEBTS } from '@/constants/sampleFinance';
import { PATHS } from '@/constants/site';
import { simulateRepayment } from '@/utils/finance';

/** A real payoff plan shrinking to zero; the columns share the footer's color and grow out of it. */
const { balances } = simulateRepayment(SAMPLE_DEBTS, 1_000_000, 'avalanche');

export default function CallToAction() {
  return (
    <section data-tone="cobalt" className="relative isolate overflow-hidden">
      <Container className="pt-20 pb-64 sm:pt-28 lg:pb-56">
        <InView className="rise lg:ml-auto lg:w-[56%]">
          <SectionTitle>Bắt đầu từ khoản nợ khiến bạn lo nhất</SectionTitle>
          <p className="mt-5 max-w-xl text-lg">Nhập một khoản nợ để xem lãi thực và thời gian tất toán.</p>
          <ButtonLink to={PATHS.register} className="mt-9">
            Tạo tài khoản
          </ButtonLink>
        </InView>
      </Container>
      <ColumnField
        columns={balances.map((balance) => ({ base: balance / balances[0] }))}
        baseClassName="bg-night"
        className="absolute inset-x-0 bottom-0 -z-10 h-48 lg:h-[56%]"
      />
    </section>
  );
}
