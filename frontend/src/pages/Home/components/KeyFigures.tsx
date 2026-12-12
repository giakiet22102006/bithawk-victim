import Container from '@/components/ui/Container';

const FIGURES = [
  { value: '3 ngày', label: 'Nhắc trước khi một khoản nợ đến hạn' },
  { value: '35%', label: 'Tỷ lệ trả nợ trên thu nhập bắt đầu được cảnh báo' },
  { value: '2 chiến lược', label: 'Trả nợ được mô phỏng song song để bạn so sánh' },
  { value: '5 nhóm tài sản', label: 'Trong gợi ý phân bổ theo khẩu vị rủi ro' },
];

export default function KeyFigures() {
  return (
    <section aria-label="BitHawk theo dõi giúp bạn" className="border-line border-b">
      <Container>
        <dl className="divide-line grid divide-y sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {FIGURES.map(({ value, label }) => (
            <div
              key={value}
              className="flex flex-col-reverse justify-end py-6 sm:py-9 lg:px-7 lg:first:pl-0 lg:last:pr-0"
            >
              <dt className="mt-1.5 text-sm">{label}</dt>
              <dd className="text-ink text-2xl font-semibold tracking-tight">{value}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
