import { ADVISOR_TOPICS } from '../constants/advisorTopics.ts';
import { TOPICS, UNKNOWN_REPLY } from '../constants/chatTopics.ts';
import type { Block, ChatRequest, Conversation, GeneralTopicId, Reply, TopicId } from '../types/chat';
import { countDays } from './date.ts';
import { calcDebtRates, type RateTerms } from './finance.ts';
import { formatAmount, formatPercent } from './format.ts';

export const matchTopic = (question: string) =>
  (Object.keys(TOPICS) as GeneralTopicId[]).find((id) => TOPICS[id].keywords.test(question.normalize('NFC').trim()));

export const getQuestion = (id: TopicId) => ({ ...TOPICS, ...ADVISOR_TOPICS })[id].question;

const getResultReply = (loan: RateTerms): Reply => ({
  blocks: [
    {
      type: 'text',
      text: `Với khoản này, mỗi năm bạn thực trả **${formatPercent(calcDebtRates(loan).effectiveAnnualRate)}**, không phải ${formatPercent(loan.annualRate)}.`,
    },
    { type: 'statement', loan },
  ],
  actions: ['start', 'calc'],
});

export function buildReply({ question, topic, loan }: ChatRequest): Reply {
  if (loan) return getResultReply(loan);
  const id = topic && topic in TOPICS ? (topic as GeneralTopicId) : matchTopic(question);
  return id ? TOPICS[id].reply : UNKNOWN_REPLY;
}

const splitWords = (text: string) => text.split(/(?<= )/);

/** Figures, tables and cards appear in one step. */
const countBlockWords = (block: Block) => {
  /* A table arrives a row at a time. */
  if (block.type === 'fields') return block.items.length;
  if (block.type === 'list') return block.items.reduce((total, item) => total + splitWords(item).length, 0);
  if (block.type === 'text' || block.type === 'heading' || block.type === 'note') return splitWords(block.text).length;
  return 1;
};

export const countWords = (blocks: Block[]) => blocks.reduce((total, block) => total + countBlockWords(block), 0);

/** The first `count` words of an answer, for revealing it bit by bit. */
export function takeWords(blocks: Block[], count: number): Block[] {
  let left = count;
  const take = (text: string) => {
    const words = splitWords(text).slice(0, Math.max(0, left));
    left -= words.length;
    return words.join('');
  };
  const taken: Block[] = [];
  for (const block of blocks) {
    if (left <= 0) break;
    if (block.type === 'text' || block.type === 'heading' || block.type === 'note') {
      taken.push({ ...block, text: take(block.text) });
    } else if (block.type === 'fields') {
      const items = block.items.slice(0, left);
      left -= items.length;
      taken.push({ ...block, items });
    } else if (block.type === 'list') taken.push({ ...block, items: block.items.map(take).filter(Boolean) });
    else {
      left -= 1;
      taken.push(block);
    }
  }
  return taken;
}

const describeBlock = (block: Block) => {
  switch (block.type) {
    case 'text':
    case 'heading':
    case 'note':
    case 'code':
      return block.text;
    case 'fields':
      return block.items.map(({ label, value }) => `${label}: ${value}`).join('\n');
    case 'list':
      return block.items.map((item, index) => `${block.isOrdered ? `${index + 1}.` : '-'} ${item}`).join('\n');
    case 'statement':
      return `Lãi bạn thực trả mỗi năm: ${formatPercent(calcDebtRates(block.loan).effectiveAnnualRate)}`;
    case 'bars':
    case 'rows':
      return block.items.map(({ label, amount }) => `${label}: ${formatAmount(amount)}`).join('\n');
    case 'figure':
      return `${block.title}. ${block.note}`;
    case 'proposal':
      return `Đề xuất: trả thêm ${formatAmount(block.to)} mỗi tháng thay vì ${formatAmount(block.from)}.`;
  }
};

/** For copying and for the history preview. */
export const toPlainText = (blocks: Block[]) => blocks.map(describeBlock).join('\n').replaceAll('**', '');

/** History sections, newest first. Empty ones are left out. */
export function groupByAge(conversations: Conversation[], today: Date) {
  const sorted = [...conversations].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const age = ({ updatedAt }: Conversation) => countDays(new Date(updatedAt), today);
  return [
    { label: 'Hôm nay', items: sorted.filter((chat) => age(chat) <= 0) },
    { label: '7 ngày qua', items: sorted.filter((chat) => age(chat) > 0 && age(chat) <= 7) },
    { label: 'Cũ hơn', items: sorted.filter((chat) => age(chat) > 7) },
  ].filter(({ items }) => items.length > 0);
}
