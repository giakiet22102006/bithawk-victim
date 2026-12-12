import type { ReactNode } from 'react';
import Container from '@/components/ui/Container';
import InView from '@/components/ui/InView';
import SectionTitle from '@/components/ui/SectionTitle';
import { cn } from '@/lib/utils';
import { AdvisorPreview, AllocationPreview, DebtPreview, SpendingPreview } from './SolutionPreviews';

interface TileProps {
  id: string;
  tone: 'paper' | 'sky' | 'night';
  title: string;
  description: string;
  className?: string;
  children: ReactNode;
}

function Tile({ id, tone, title, description, className, children }: TileProps) {
  return (
    <InView id={id} className={cn('rise scroll-mt-6', className)}>
      <article data-tone={tone} className="rounded-panel flex h-full flex-col p-6 sm:p-9">
        <h3 className="type-display text-2xl leading-tight sm:text-[1.75rem]">{title}</h3>
        <p className="mt-3 max-w-[46ch]">{description}</p>
        <div className="mt-8 flex flex-1 flex-col justify-end">{children}</div>
      </article>
    </InView>
  );
}

export default function Solutions() {
  return (
    <section id="giai-phap" data-tone="ice" aria-labelledby="giai-phap-title" className="py-20 sm:py-28">
      <Container>
        <InView className="rise">
          <SectionTitle id="giai-phap-title" className="max-w-4xl">
            Một bộ số liệu cho toàn bộ tài chính cá nhân
          </SectionTitle>
          <p className="mt-5 max-w-2xl text-lg">
            Nợ, chi tiêu và đầu tư ảnh hưởng lẫn nhau, nên BitHawk đặt chúng cạnh nhau. Số liệu dưới đây là ví dụ của
            một người.
          </p>
        </InView>

        <div className="mt-12 grid gap-4 sm:mt-16 lg:grid-cols-12">
          <Tile
            tone="paper"
            id="quan-ly-no"
            title="Quản lý nợ"
            description="Gom thẻ tín dụng, vay tiêu dùng và ví trả sau về một bảng. BitHawk nhắc bạn trước hạn 3 ngày."
            className="lg:col-span-7"
          >
            <DebtPreview />
          </Tile>
          <Tile
            tone="sky"
            id="chi-tieu"
            title="Chi tiêu và ví"
            description="Ghi lại dòng tiền theo ví và nhóm chi, thấy ngay số còn lại để trả nợ."
            className="lg:delay-100 lg:col-span-5"
          >
            <SpendingPreview />
          </Tile>
          <Tile
            tone="paper"
            id="dau-tu"
            title="Định hướng đầu tư"
            description="Tỷ trọng tham khảo theo khẩu vị rủi ro của bạn và tâm lý thị trường."
            className="lg:col-span-5"
          >
            <AllocationPreview />
          </Tile>
          <Tile
            tone="night"
            id="tro-ly-ai"
            title="Trợ lý AI"
            description="Hỏi bằng tiếng Việt, nhận câu trả lời tính từ số liệu bạn đã nhập."
            className="lg:delay-100 lg:col-span-7"
          >
            <AdvisorPreview />
          </Tile>
        </div>
      </Container>
    </section>
  );
}
