import Container from '@/components/ui/Container';
import InView from '@/components/ui/InView';
import SectionTitle from '@/components/ui/SectionTitle';
import { cn } from '@/lib/utils';

const STEPS = [
  {
    tone: 'ice',
    height: 'lg:min-h-[18rem]',
    title: 'Nhập số liệu',
    description:
      'Khai báo thu nhập, các khoản nợ và chi tiêu chính. Mỗi khoản nợ cần dư nợ, lãi suất, phí và ngày đến hạn.',
  },
  {
    tone: 'sky',
    height: 'lg:min-h-[26.5rem]',
    title: 'Xem tình trạng',
    description: 'BitHawk tính lãi thực, tỷ lệ trả nợ trên thu nhập và chỉ ra khoản nào đang tốn kém nhất.',
  },
  {
    tone: 'cobalt',
    height: 'lg:min-h-[35rem]',
    title: 'Chọn kế hoạch',
    description: 'So sánh các cách trả nợ, chọn một cách rồi theo dõi tiến độ và lời nhắc hằng tháng.',
  },
];

/** The steps are drawn as stairs standing on the next section. */
export default function HowItWorks() {
  return (
    <section
      id="cach-hoat-dong"
      data-tone="paper"
      aria-labelledby="cach-hoat-dong-title"
      className="overflow-hidden pt-20 sm:pt-28"
    >
      <Container className="lg:relative">
        <InView className="rise max-w-xl lg:absolute lg:max-w-[32rem]">
          <SectionTitle id="cach-hoat-dong-title">Ba bước để có một kế hoạch rõ ràng</SectionTitle>
        </InView>
        <InView threshold={0.25}>
          <ol className="mt-12 grid lg:mt-0 lg:grid-cols-3 lg:items-end">
            {STEPS.map(({ tone, height, title, description }, index) => (
              <li
                key={title}
                data-tone={tone}
                className={cn('wipe-y p-7 sm:p-9', height)}
                style={{ transitionDelay: `${index * 150}ms` }}
              >
                <span aria-hidden className="type-display text-ink block text-6xl leading-none">
                  {index + 1}
                </span>
                <h3 className="type-display mt-6 text-2xl">{title}</h3>
                <p className="mt-3 max-w-[38ch]">{description}</p>
              </li>
            ))}
          </ol>
        </InView>
      </Container>
    </section>
  );
}
