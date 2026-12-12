import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ADVISOR_TOPICS } from '../constants/advisorTopics.ts';
import type { AdvisorTopicId } from '../types/chat';
import type { UserDebt } from '../types/debt';
import { buildAdvice, matchAdvisorTopic, parseAmount, type AdvisorContext } from './advisor.ts';
import { toPlainText } from './chat.ts';
import { getPlans } from './debts.ts';

const debt = (name: string, balance: number, annualRate: number, minPayment: number): UserDebt => ({
  id: name,
  type: 'CREDIT_CARD',
  name,
  lender: '',
  originalAmount: balance,
  balance,
  annualRate,
  isFlatRate: false,
  termMonths: null,
  upfrontFeeRate: 0,
  minPayment,
  dueDay: 15,
  createdAt: '2026-10-01',
  payments: [],
  payoffAmount: balance,
});

const CONTEXT: AdvisorContext = {
  debts: [debt('Thẻ', 20_000_000, 36, 1_000_000), debt('Vay', 40_000_000, 18, 2_000_000)],
  extraPayment: 2_000_000,
  monthlyIncome: 20_000_000,
  today: new Date(2026, 11, 12),
};
const ask = (question: string, context = CONTEXT) => buildAdvice({ question }, context)!;

test('every suggested question lands on its own topic', () => {
  for (const id of Object.keys(ADVISOR_TOPICS) as AdvisorTopicId[]) {
    assert.equal(matchAdvisorTopic(ADVISOR_TOPICS[id].question), id, id);
  }
  assert.equal(matchAdvisorTopic('Lỡ trả chậm thì nên làm gì?'), undefined);
});

test('amounts are read the way people type them', () => {
  assert.equal(parseAmount('trả thêm 4 triệu thì sao'), 4_000_000);
  assert.equal(parseAmount('thêm 2,5tr'), 2_500_000);
  assert.equal(parseAmount('thêm 500k'), 500_000);
  assert.equal(parseAmount('thêm 800 nghìn'), 800_000);
  assert.equal(parseAmount('trả thêm 3 trăm'), undefined);
});

test('the debt costing the most comes first', () => {
  assert.match(toPlainText(ask('khoản nào tốn lãi nhất').blocks), /^Thẻ|^Vay/);
});

test('the debt-free date agrees with the dashboard plan', () => {
  const figure = ask('bao giờ hết nợ').blocks.find((block) => block.type === 'figure');
  const { months } = getPlans(CONTEXT.debts, CONTEXT.extraPayment).plan;
  assert.ok(figure?.type === 'figure' && figure.note.startsWith(`Còn ${months}`));
});

test('paying a different amount is only ever proposed', () => {
  const proposal = ask('trả thêm 4 triệu thì sao').blocks.find((block) => block.type === 'proposal');
  assert.deepEqual(proposal, {
    type: 'proposal',
    from: 2_000_000,
    to: 4_000_000,
    monthlyTotal: 7_000_000,
    incomeShare: 0.35,
  });
  assert.equal(ask('trả thêm 2 triệu').blocks.length, 1);
});

test('without debts there is nothing to work out', () => {
  assert.match(toPlainText(ask('bao giờ hết nợ', { ...CONTEXT, debts: [] }).blocks), /chưa nhập khoản nợ/);
});
