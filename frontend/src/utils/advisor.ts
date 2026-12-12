import { ADVISOR_TOPICS } from '../constants/advisorTopics.ts';
import type { AdvisorTopicId, ChatRequest, Reply, TopicId } from '../types/chat';
import type { UserDebt } from '../types/debt';
import { formatMonth } from './date.ts';
import {
  getMonthItems,
  getMonthlyInterest,
  getPlans,
  getPriorityDebt,
  getTotalMinimum,
  isCleared,
  neverEnds,
} from './debts.ts';
import { describeDue } from './dueText.ts';
import { formatAmount, formatMonths, formatPercent } from './format.ts';

/** What "what if I paid more?" means when no amount is named. */
const DEFAULT_EXTRA = 3_000_000;
/** The same line as on the dashboard and the home page. */
const WARNING_RATIO = 0.35;

export interface AdvisorContext {
  debts: UserDebt[];
  extraPayment: number;
  monthlyIncome: number | null;
  today: Date;
}

/** "4 triệu", "2,5tr", "500k", "800 nghìn" in VND. */
export function parseAmount(text: string): number | undefined {
  const found = text.normalize('NFC').match(/(\d+(?:[.,]\d+)?)\s*(triệu|tr(?![\p{L}])|k(?![\p{L}])|nghìn|ngàn)/iu);
  if (!found) return undefined;
  const value = Number(found[1].replace(',', '.'));
  return Math.round(value * (/^(k|ngh|ngà)/i.test(found[2]) ? 1_000 : 1_000_000));
}

export const matchAdvisorTopic = (question: string) =>
  (Object.keys(ADVISOR_TOPICS) as AdvisorTopicId[]).find((id) =>
    ADVISOR_TOPICS[id].keywords.test(question.normalize('NFC')),
  );

const text = (value: string) => ({ type: 'text' as const, text: value });
const answer = (value: string, followUps: TopicId[]): Reply => ({ blocks: [text(value)], followUps });

function describeEffect(amount: number, { debts, extraPayment, today }: AdvisorContext) {
  const now = getPlans(debts, extraPayment).plan;
  const then = getPlans(debts, amount).plan;
  if (neverEnds(then)) return 'nợ vẫn không giảm';
  const date = `hết nợ tháng **${formatMonth(then.months, today)}**`;
  if (neverEnds(now)) return `${date}, thay vì không bao giờ hết`;
  const sooner = now.months - then.months;
  const saved = now.totalInterest - then.totalInterest;
  if (saved >= 0) {
    return `${date}${sooner > 0 ? `, sớm hơn ${formatMonths(sooner)}` : ''} và bớt **${formatAmount(saved)}** lãi`;
  }
  return `${date}${sooner < 0 ? `, muộn hơn ${formatMonths(-sooner)}` : ''} và tốn thêm **${formatAmount(-saved)}** lãi`;
}

const BUILDERS: Record<AdvisorTopicId, (context: AdvisorContext, question: string) => Reply> = {
  cost({ debts }) {
    const open = debts.filter((debt) => !isCleared(debt)).sort((a, b) => getMonthlyInterest(b) - getMonthlyInterest(a));
    const [top] = open;
    return {
      blocks: [
        text(`**${top.name}** đang tốn lãi nhất, khoảng **${formatAmount(getMonthlyInterest(top))}** mỗi tháng.`),
        { type: 'bars', items: open.map((debt) => ({ label: debt.name, amount: getMonthlyInterest(debt) })) },
      ],
      followUps: ['extra', 'date'],
    };
  },

  date({ debts, extraPayment, today }) {
    const { plan, minimum } = getPlans(debts, extraPayment);
    if (neverEnds(plan)) {
      return answer('Với mức đang trả, tiền trả mỗi tháng chưa đủ tiền lãi nên nợ sẽ không hết.', ['extra', 'cost']);
    }
    const compared = neverEnds(minimum)
      ? 'Chỉ trả tối thiểu thì nợ không bao giờ hết.'
      : minimum.months > plan.months
        ? `Sớm hơn ${formatMonths(minimum.months - plan.months)} và bớt ${formatAmount(minimum.totalInterest - plan.totalInterest)} lãi so với chỉ trả tối thiểu.`
        : 'Bằng với khi chỉ trả tối thiểu.';
    return {
      blocks: [
        text(
          extraPayment
            ? `Với mức đang trả, gồm ${formatAmount(extraPayment)} trả thêm mỗi tháng, bạn hết nợ vào:`
            : 'Nếu chỉ trả mức tối thiểu và dồn tiếp khi xong từng khoản, bạn hết nợ vào:',
        ),
        {
          type: 'figure',
          title: `Tháng ${formatMonth(plan.months, today)}`,
          note: `Còn ${formatMonths(plan.months)}. ${compared}`,
        },
      ],
      followUps: ['extra', 'cost'],
    };
  },

  extra(context, question) {
    const { debts, extraPayment, monthlyIncome } = context;
    const amount = parseAmount(question) ?? DEFAULT_EXTRA;
    if (amount === extraPayment) {
      return answer(`Bạn đang trả thêm đúng **${formatAmount(amount)}** mỗi tháng rồi.`, ['date', 'cost']);
    }
    const monthlyTotal = getTotalMinimum(debts) + amount;
    return {
      blocks: [
        text(
          `Nếu trả thêm **${formatAmount(amount)}** mỗi tháng thay vì ${formatAmount(extraPayment)}: ${describeEffect(amount, context)}. Tiền thêm dồn vào **${getPriorityDebt(debts)!.name}** trước.`,
        ),
        {
          type: 'proposal',
          from: extraPayment,
          to: amount,
          monthlyTotal,
          incomeShare: monthlyIncome ? monthlyTotal / monthlyIncome : undefined,
        },
      ],
      followUps: ['date', 'ratio'],
    };
  },

  due({ debts, extraPayment, today }) {
    const items = getMonthItems(debts, extraPayment, today).filter(({ due }) => !due.isPaid);
    if (items.length === 0) return answer('Tháng này bạn không còn kỳ nào phải trả.', ['date', 'cost']);
    const total = items.reduce((sum, { amount }) => sum + amount, 0);
    return {
      blocks: [
        text(
          `Còn **${items.length} kỳ**, tổng **${formatAmount(total)}**. Gần nhất là ${items[0].debt.name}: ${describeDue(items[0].due).toLowerCase()}.`,
        ),
        {
          type: 'rows',
          items: items.map(({ debt, due, amount }) => ({ label: debt.name, note: describeDue(due), amount })),
        },
      ],
      followUps: ['cost', 'ratio'],
    };
  },

  ratio({ debts, extraPayment, monthlyIncome }) {
    if (!monthlyIncome) {
      return answer('Mình chưa biết thu nhập của bạn. Bạn nhập ở Tổng quan, mục "Trả nợ trên thu nhập" nhé.', ['due']);
    }
    const minimum = getTotalMinimum(debts);
    const ratio = minimum / monthlyIncome;
    const verdict = ratio < WARNING_RATIO ? 'Vẫn dưới' : 'Đã vượt';
    const blocks = [
      text(
        `Mức trả tối thiểu là **${formatAmount(minimum)}** trên thu nhập ${formatAmount(monthlyIncome)}, tức **${formatPercent(ratio * 100)}**. ${verdict} mức cảnh báo ${formatPercent(WARNING_RATIO * 100)}.`,
      ),
    ];
    if (extraPayment) {
      blocks.push(
        text(
          `Tính cả ${formatAmount(extraPayment)} trả thêm thì là ${formatPercent(((minimum + extraPayment) / monthlyIncome) * 100)}. Tháng nào hụt thu, bạn có thể bỏ phần trả thêm trước.`,
        ),
      );
    }
    return { blocks, followUps: ['due', 'date'] };
  },
};

/** An answer from the user's own figures. Undefined when the question is not about them. */
export function buildAdvice({ question, topic }: ChatRequest, context: AdvisorContext): Reply | undefined {
  const id = topic && topic in ADVISOR_TOPICS ? (topic as AdvisorTopicId) : matchAdvisorTopic(question);
  if (!id) return undefined;
  if (context.debts.length === 0) {
    return answer('Bạn chưa nhập khoản nợ nào, nên mình chưa có số để tính. Thêm khoản đầu tiên ở Tổng quan nhé.', []);
  }
  if (context.debts.every(isCleared)) return answer('Bạn đã trả hết mọi khoản. Không còn gì phải lên kế hoạch.', []);
  return BUILDERS[id](context, question);
}
