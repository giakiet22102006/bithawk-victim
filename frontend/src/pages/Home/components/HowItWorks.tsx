import Section from '@/components/ui/Section';

const STEPS = [
  {
    title: 'Nhập số liệu',
    description:
      'Khai báo thu nhập, các khoản nợ và chi tiêu chính. Mỗi khoản nợ cần dư nợ, lãi suất, phí và ngày đến hạn.',
  },
  {
    title: 'Xem tình trạng',
    description: 'BitHawk tính lãi thực, tỷ lệ trả nợ trên thu nhập và chỉ ra khoản nào đang tốn kém nhất.',
  },
  {
    title: 'Chọn kế hoạch',
    description: 'So sánh các phương án trả nợ, chọn một phương án rồi theo dõi tiến độ và lời nhắc hằng tháng.',
  },
];

export default function HowItWorks() {
  return (
    <Section id="cach-hoat-dong" title="Ba bước để có một kế hoạch rõ ràng">
      <ol className="border-line grid gap-10 border-t md:grid-cols-3 md:gap-8">
        {STEPS.map(({ title, description }, index) => (
          <li key={title} className="border-accent -mt-px border-t-2 pt-6">
            <span aria-hidden className="text-accent font-semibold">
              {index + 1}
            </span>
            <h3 className="mt-2 text-xl">{title}</h3>
            <p className="mt-3 max-w-prose">{description}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
