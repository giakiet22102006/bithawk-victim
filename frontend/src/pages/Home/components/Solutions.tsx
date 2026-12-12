import type { ReactNode } from 'react';
import Container from '@/components/ui/Container';
import InView from '@/components/ui/InView';
import SectionTitle from '@/components/ui/SectionTitle';
import { SITE_NAME } from '@/constants/site';
import { cn } from '@/lib/utils';
import AdvisorPreview from './AdvisorPreview';
import AllocationPreview from './AllocationPreview';
import DebtCards from './DebtCards';
import ReminderPhone from './ReminderPhone';
import SpendingPreview from './SpendingPreview';

interface TileProps {
  id: string;
  title: string;
  description: string;
  tone?: 'paper' | 'night';
  /** Grid placement and entrance delay. */
  className: string;
  /** Extra surface styling. */
  surfaceClassName?: string;
  children: ReactNode;
}

function Tile({ id, title, description, tone = 'paper', className, surfaceClassName, children }: TileProps) {
  return (
    <InView id={id} className={cn('rise scroll-mt-6', className)}>
      <article
        data-tone={tone}
        className={cn(
          'rounded-panel shadow-card hover:shadow-float ease-glide relative flex h-full flex-col overflow-hidden px-5.5 py-6.5 transition duration-400 hover:-translate-y-1 sm:p-9',
          surfaceClassName,
        )}
      >
        <h3 className="type-display text-2xl leading-tight">{title}</h3>
        <p className="mt-2.5">{description}</p>
        {children}
      </article>
    </InView>
  );
}

export default function Solutions() {
  return (
    <section
      id="giai-phap"
      data-tone="ice"
      aria-labelledby="giai-phap-title"
      className="bg-linear-to-b from-[#f1f5fe] to-[#e6eefd] pt-14 pb-20 sm:pt-20 sm:pb-28"
    >
      <Container>
        <InView className="rise">
          <SectionTitle id="giai-phap-title" className="max-w-3xl">
            Nợ, chi tiêu và đầu tư nằm chung một chỗ
          </SectionTitle>
          <p className="mt-5 max-w-2xl text-lg">
            Ba thứ này ảnh hưởng lẫn nhau, nên {SITE_NAME} đặt chúng cạnh nhau để bạn quyết định dễ hơn.
          </p>
        </InView>

        <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-5 sm:mt-14 lg:grid-cols-12">
          <Tile
            id="quan-ly-no"
            title="Thấy hết các khoản nợ"
            description="Gom thẻ tín dụng, khoản vay và ví trả sau về một nơi, kèm lãi thật và ngày đến hạn."
            className="lg:col-span-7"
          >
            <DebtCards />
          </Tile>
          <Tile
            id="nhac-han"
            title="Nhắc trước khi đến hạn"
            description={`${SITE_NAME} báo trước 3 ngày để bạn không mất tiền phạt trễ hạn.`}
            className="lg:col-span-5 lg:delay-100"
            surfaceClassName="bg-linear-160 from-[#dbe6fd] to-[#b9cdf9] [--color-body:#33426f]"
          >
            <ReminderPhone />
          </Tile>
          <Tile
            id="chi-tieu"
            title="Biết tiền đi đâu"
            description="Thấy ngay số còn lại sau khi trả nợ."
            className="lg:col-span-6 xl:col-span-4"
          >
            <SpendingPreview />
          </Tile>
          <Tile
            id="dau-tu"
            title="Đầu tư hợp khẩu vị"
            description="Chọn mức rủi ro, xem tỷ trọng gợi ý."
            className="lg:col-span-6 lg:delay-100 xl:col-span-4"
          >
            <AllocationPreview />
          </Tile>
          <Tile
            id="tro-ly-ai"
            title="Trợ lý AI"
            description="Hỏi bằng tiếng Việt, trả lời từ số liệu của bạn."
            tone="night"
            className="lg:col-span-12 xl:col-span-4 xl:delay-200"
            surfaceClassName="bg-[radial-gradient(420px_300px_at_90%_0,#24479f,transparent)]"
          >
            <AdvisorPreview />
          </Tile>
        </div>
      </Container>
    </section>
  );
}
