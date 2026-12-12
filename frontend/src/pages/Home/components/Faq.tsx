import { Plus } from 'lucide-react';
import Container from '@/components/ui/Container';
import InView from '@/components/ui/InView';
import SectionTitle from '@/components/ui/SectionTitle';
import { SITE_NAME } from '@/constants/site';

const QUESTIONS = [
  {
    question: 'Tôi cần chuẩn bị gì để bắt đầu?',
    answer:
      'Hợp đồng vay hoặc sao kê mới nhất, trong đó có dư nợ, lãi suất, các loại phí và ngày đến hạn. Nếu chưa rõ khoản phí nào, bạn vẫn tính được, nhưng lãi thật sẽ hiện thấp hơn thực tế.',
  },
  {
    question: 'Nên ưu tiên khoản lãi cao hay khoản nhỏ trước?',
    answer: `Ưu tiên lãi cao thường tốn ít tiền lãi nhất. Ưu tiên khoản nhỏ giúp bạn sớm tất toán được một khoản và dễ duy trì động lực. ${SITE_NAME} tính cả hai để bạn thấy mức chênh lệch.`,
  },
  {
    question: 'Tỷ lệ trả nợ trên thu nhập bao nhiêu là an toàn?',
    answer: `${SITE_NAME} cảnh báo từ 35% và coi trên 50% là rủi ro cao, vì khi đó một tháng giảm thu nhập cũng có thể khiến bạn trễ hạn nhiều khoản cùng lúc.`,
  },
  {
    question: 'Gợi ý phân bổ có phải lời khuyên đầu tư không?',
    answer:
      'Không. Tỷ trọng được tính từ khẩu vị rủi ro bạn khai báo và tâm lý thị trường, chỉ để tham khảo. Bạn nên tự đánh giá hoặc hỏi chuyên gia trước khi đầu tư.',
  },
];

export default function Faq() {
  return (
    <section id="hoi-dap" data-tone="paper" aria-labelledby="hoi-dap-title" className="py-20 sm:py-28">
      <Container className="grid gap-x-16 gap-y-10 lg:grid-cols-[23.5rem_1fr]">
        <InView className="rise">
          <SectionTitle id="hoi-dap-title">Bạn hỏi, {SITE_NAME} trả lời</SectionTitle>
        </InView>
        <InView className="rise border-line divide-line divide-y border-y">
          {QUESTIONS.map(({ question, answer }, index) => (
            <details key={question} className="group" open={index === 0}>
              <summary className="text-ink flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                {question}
                <Plus
                  size={22}
                  aria-hidden
                  className="text-accent shrink-0 transition-transform duration-200 group-open:rotate-45"
                />
              </summary>
              <p className="max-w-[70ch] pb-7">{answer}</p>
            </details>
          ))}
        </InView>
      </Container>
    </section>
  );
}
