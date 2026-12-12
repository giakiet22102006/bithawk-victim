import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EXAMPLE_LOAN, TOPICS, UNKNOWN_REPLY } from '../constants/chatTopics.ts';
import type { Conversation, GeneralTopicId } from '../types/chat';
import { buildReply, countWords, groupByAge, matchTopic, takeWords, toPlainText } from './chat.ts';
import { calcDebtRates } from './finance.ts';

test('every suggested question lands on its own topic', () => {
  for (const id of Object.keys(TOPICS) as GeneralTopicId[]) assert.equal(matchTopic(TOPICS[id].question), id, id);
});

test('typed questions find their topic, even in decomposed Vietnamese', () => {
  assert.equal(matchTopic('Quên trả thẻ tín dụng 3 ngày'), 'late');
  assert.equal(matchTopic('Trả nợ 40% lương có sao không?'), 'safe');
  assert.equal(matchTopic('Trả khoản nhỏ trước được không'), 'order');
  assert.equal(matchTopic('lãi phẳng là gì'.normalize('NFD')), 'rate');
  assert.equal(matchTopic('xin chào'), undefined);
  assert.equal(buildReply({ question: 'xin chào' }), UNKNOWN_REPLY);
});

test('the advertised example really costs about 27%', () => {
  assert.equal(calcDebtRates(EXAMPLE_LOAN).effectiveAnnualRate.toFixed(1), '27.3');
});

test('a filled form answers with that loan', () => {
  const reply = buildReply({ question: '', loan: EXAMPLE_LOAN });
  assert.match(toPlainText(reply.blocks), /thực trả 27,3%, không phải 14%/);
});

test('an answer is revealed word by word and ends complete', () => {
  const { blocks } = TOPICS.rate.reply;
  assert.deepEqual(takeWords(blocks, 1), [{ type: 'text', text: 'Vì ' }]);
  assert.deepEqual(takeWords(blocks, countWords(blocks)), blocks);
  assert.equal(takeWords(blocks, countWords(blocks) - 1).length, blocks.length - 1);
  assert.deepEqual(takeWords(blocks, 0), []);
});

test('history is grouped by age, newest first', () => {
  const chat = (id: string, updatedAt: string): Conversation => ({ id, title: id, updatedAt, messages: [] });
  const groups = groupByAge(
    [chat('old', '2026-11-01T05:00:00'), chat('early', '2026-12-12T01:00:00'), chat('late', '2026-12-12T09:00:00')],
    new Date(2026, 11, 12),
  );
  assert.deepEqual(
    groups.map(({ label, items }) => [label, items.map(({ id }) => id)]),
    [
      ['Hôm nay', ['late', 'early']],
      ['Cũ hơn', ['old']],
    ],
  );
});
