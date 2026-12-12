import { ArrowRight } from 'lucide-react';
import ButtonLink from '@/components/ui/ButtonLink';
import Container from '@/components/ui/Container';
import { PATHS } from '@/constants/site';
import LoanCostCalculator from './LoanCostCalculator';

export default function Hero() {
  return (
    <section className="bg-surface border-line border-b">
      <Container className="grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1fr_28rem] lg:gap-16">
        <div>
          <h1 className="text-4xl leading-[1.18] tracking-tight sm:text-[3.25rem] sm:leading-[1.18]">
            Biết rõ chi phí thật của mọi khoản nợ
          </h1>
          <p className="mt-6 max-w-xl text-lg">
            BitHawk tính lãi suất thực, lập kế hoạch trả nợ và gợi ý phân bổ tiết kiệm, dựa trên số liệu của chính bạn.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <ButtonLink to={PATHS.register}>
              Tạo tài khoản <ArrowRight size={18} aria-hidden />
            </ButtonLink>
            <ButtonLink to="/#giai-phap" variant="secondary">
              Xem giải pháp
            </ButtonLink>
          </div>
        </div>
        <LoanCostCalculator />
      </Container>
    </section>
  );
}
