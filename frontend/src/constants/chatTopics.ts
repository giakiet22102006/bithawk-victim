import type { GeneralTopicId, Reply } from '@/types/chat';
import type { RateTerms } from '@/utils/finance';
import { SITE_NAME } from './site.ts';

/** The loan behind the "14% becomes 27%" question. */
export const EXAMPLE_LOAN: RateTerms = {
  originalAmount: 50_000_000,
  annualRate: 14,
  isFlatRate: true,
  termMonths: 36,
  upfrontFeeRate: 0,
};

interface Topic {
  question: string;
  /** What a typed question has to contain to land here. */
  keywords: RegExp;
  reply: Reply;
}

/*
 * The assistant's script, used until an AI server is connected. Keep the claims in step with the home page and the app.
 * Listed in matching order: the first topic whose keywords appear wins.
 */
export const TOPICS: Record<GeneralTopicId, Topic> = {
  calc: {
    question: 'Tính lãi thật khoản vay của tôi',
    keywords: /^tính|tính (giúp|thử|hộ)/i,
    reply: {
      blocks: [
        {
          type: 'text',
          text: 'Được. Điền theo hợp đồng của bạn, mình tính ngay. Số liệu chỉ nằm trên máy này, không gửi đi đâu.',
        },
      ],
      hasRateForm: true,
    },
  },
  late: {
    question: 'Lỡ trả chậm thì nên làm gì?',
    keywords: /(trả|đóng|nộp) (chậm|trễ|muộn)|(chậm|trễ|quá) (trả|hạn)|quên trả|nợ xấu|\bcic\b/i,
    reply: {
      blocks: [
        {
          type: 'list',
          isOrdered: true,
          items: [
            'Trả ngay mức tối thiểu nếu còn khả năng, để phí phạt không tăng thêm.',
            'Gọi bên cho vay, hỏi rõ phí trễ hạn và xin giãn hạn nếu cần.',
            'Đừng vay nóng để đắp vào. Lãi thường cao hơn nhiều.',
          ],
        },
        { type: 'text', text: 'Trễ lâu có thể bị ghi vào lịch sử tín dụng (CIC) và khó vay sau này.' },
      ],
      followUps: ['safe', 'order'],
    },
  },
  safe: {
    question: 'Trả nợ bao nhiêu phần thu nhập thì an toàn?',
    keywords: /thu nhập|lương|\bdti\b/i,
    reply: {
      blocks: [
        { type: 'text', text: 'Lấy tổng tiền trả nợ mỗi tháng chia cho thu nhập:' },
        {
          type: 'list',
          items: [
            '**Dưới 35%:** vẫn trong mức kiểm soát được.',
            `**Từ 35%:** ${SITE_NAME} bắt đầu cảnh báo.`,
            '**Trên 50%:** rủi ro cao. Chỉ một tháng giảm thu nhập cũng có thể trễ nhiều khoản.',
          ],
        },
      ],
      followUps: ['order', 'late'],
    },
  },
  order: {
    question: 'Nên trả khoản nợ nào trước?',
    keywords: /(khoản|nợ) nào|trả .*trước|ưu tiên|thứ tự|snowball|avalanche|tuyết lăn/i,
    reply: {
      blocks: [
        { type: 'text', text: 'Trả đủ mức tối thiểu cho mọi khoản, rồi chọn một trong hai cách cho số tiền dư:' },
        {
          type: 'list',
          items: [
            `**Lãi cao nhất trước:** thường tốn ít tiền lãi nhất. ${SITE_NAME} đang xếp kế hoạch theo cách này.`,
            '**Khoản nhỏ nhất trước:** sớm xong được một khoản, dễ giữ động lực.',
          ],
        },
        { type: 'text', text: 'Xong một khoản thì dồn luôn số tiền đó sang khoản tiếp theo.' },
      ],
      actions: ['start'],
      followUps: ['rate', 'late'],
    },
  },
  lock: {
    question: `${SITE_NAME} có cần mật khẩu ngân hàng không?`,
    keywords: /mật khẩu|\botp\b|bảo mật|tài khoản ngân hàng|dữ liệu|an ninh|an toàn/i,
    reply: {
      blocks: [
        {
          type: 'text',
          text: `**Không.** Bạn tự nhập dư nợ, lãi suất và ngày đến hạn. ${SITE_NAME} không cần thông tin đăng nhập ngân hàng hay mã OTP, và bạn cũng đừng gửi chúng vào khung chat này.`,
        },
      ],
      actions: ['start'],
      followUps: ['rate', 'order'],
    },
  },
  rate: {
    question: 'Vì sao lãi 14% mà thực trả tới 27%?',
    keywords: /lãi/i,
    reply: {
      blocks: [
        {
          type: 'text',
          text: 'Vì **14% được tính trên số tiền vay ban đầu**. Bạn trả gốc dần, nợ còn lại ít đi, nhưng tiền lãi mỗi tháng vẫn như cũ.',
        },
        { type: 'text', text: 'Ví dụ vay 50 triệu trong 36 tháng:' },
        { type: 'statement', loan: EXAMPLE_LOAN },
      ],
      actions: ['calc'],
      followUps: ['order', 'safe'],
    },
  },
};

/** For questions no topic covers. */
export const UNKNOWN_REPLY: Reply = {
  blocks: [
    {
      type: 'text',
      text: 'Mình chưa trả lời được câu này. Hiện mình giúp được về **lãi thật**, **thứ tự trả nợ**, **mức trả an toàn** và **trả chậm**.',
    },
  ],
  followUps: ['rate', 'order', 'safe'],
};
