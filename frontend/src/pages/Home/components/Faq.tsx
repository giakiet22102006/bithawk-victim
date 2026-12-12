import { Plus } from 'lucide-react';
import Section from '@/components/ui/Section';

const QUESTIONS = [
  {
    question: 'Vì sao lãi thực cao hơn lãi được quảng cáo?',
    answer:
      'Nhiều khoản vay tính lãi trên số tiền ban đầu dù bạn đã trả bớt gốc, và trừ phí ngay khi giải ngân. Lãi thực quy tất cả về cùng một con số theo năm để bạn so sánh các khoản vay với nhau.',
  },
  {
    question: 'Nên ưu tiên khoản lãi cao hay khoản nhỏ trước?',
    answer:
      'Ưu tiên lãi cao thường tốn ít tiền lãi nhất. Ưu tiên khoản nhỏ giúp bạn sớm tất toán được một khoản và dễ duy trì động lực. BitHawk tính cả hai để bạn thấy mức chênh lệch.',
  },
  {
    question: 'Tỷ lệ trả nợ trên thu nhập bao nhiêu là an toàn?',
    answer:
      'BitHawk cảnh báo từ 35% và coi trên 50% là rủi ro cao, vì khi đó một tháng giảm thu nhập cũng có thể khiến bạn trễ hạn nhiều khoản cùng lúc.',
  },
  {
    question: 'Gợi ý phân bổ có phải lời khuyên đầu tư không?',
    answer:
      'Không. Tỷ trọng được tính từ khẩu vị rủi ro bạn khai báo và tâm lý thị trường, chỉ để tham khảo. Bạn nên tự đánh giá hoặc hỏi chuyên gia trước khi đầu tư.',
  },
];

export default function Faq() {
  return (
    <Section id="cau-hoi" title="Câu hỏi thường gặp">
      <div className="border-line divide-line divide-y border-y">
        {QUESTIONS.map(({ question, answer }) => (
          <details key={question} className="group">
            <summary className="text-ink flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-medium [&::-webkit-details-marker]:hidden">
              {question}
              <Plus
                size={20}
                aria-hidden
                className="text-accent shrink-0 transition-transform duration-200 group-open:rotate-45"
              />
            </summary>
            <p className="max-w-[70ch] pb-6">{answer}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
