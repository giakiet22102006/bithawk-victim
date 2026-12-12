import type { AdvisorTopicId, Reply } from '../types/chat';

/* What the assistant in the app can work out from the user's own figures. Listed in matching order. */
export const ADVISOR_TOPICS: Record<AdvisorTopicId, { question: string; keywords: RegExp }> = {
  extra: { question: 'Nếu tôi trả thêm 3 triệu thì sao?', keywords: /trả thêm|dồn thêm|thêm \d/i },
  ratio: {
    question: 'Tiền trả nợ của tôi có quá sức không?',
    keywords: /thu nhập|quá sức|lương|tôi.*an toàn/i,
  },
  due: { question: 'Tháng này tôi còn phải trả gì?', keywords: /tháng này|đến hạn|còn phải trả|kỳ hạn|phải trả gì/i },
  cost: { question: 'Khoản nào đang tốn lãi nhất?', keywords: /tốn lãi|đắt nhất|lãi cao nhất|khoản nào.*lãi/i },
  date: { question: 'Bao giờ tôi hết nợ?', keywords: /hết nợ|bao giờ|bao lâu|khi nào/i },
};

/** For questions neither the figures nor the general script cover. */
export const ADVISOR_UNKNOWN_REPLY: Reply = {
  blocks: [
    {
      type: 'text',
      text: 'Mình chưa trả lời được câu này. Hiện mình xem được **lãi từng khoản**, **ngày hết nợ**, **trả thêm**, **kỳ sắp đến hạn** và **tỷ lệ trên thu nhập**.',
    },
  ],
  followUps: ['cost', 'date', 'due'],
};
