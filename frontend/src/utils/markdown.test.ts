import assert from 'node:assert/strict';
import { test } from 'node:test';
import { takeWords, toPlainText } from './chat.ts';
import { parseAnswer } from './markdown.ts';

test('headings, paragraphs and notes keep their own lines', () => {
  assert.deepEqual(parseAnswer('### Hồ sơ\n\nDòng một.\nDòng hai.\n\n> Mẹo: trả đúng hạn.'), [
    { type: 'heading', text: 'Hồ sơ' },
    { type: 'text', text: 'Dòng một.\nDòng hai.' },
    { type: 'note', text: 'Mẹo: trả đúng hạn.' },
  ]);
});

test('a list right after a sentence is still a list, and indented lines stay with their item', () => {
  assert.deepEqual(parseAnswer('Các khoản:\n- **Visa**\n  lãi 28%\n- **SPayLater**\n  lãi 18%'), [
    { type: 'text', text: 'Các khoản:' },
    { type: 'list', items: ['**Visa**\nlãi 28%', '**SPayLater**\nlãi 18%'] },
  ]);
  assert.deepEqual(parseAnswer('1. Một\n\n2. Hai'), [{ type: 'list', isOrdered: true, items: ['Một', 'Hai'] }]);
});

test('label and value lines become a table, sentences do not', () => {
  assert.deepEqual(parseAnswer('- Họ tên: Minh Anh\n- **Email:** [ĐÃ ẨN EMAIL]'), [
    {
      type: 'fields',
      items: [
        { label: 'Họ tên', value: 'Minh Anh' },
        { label: 'Email', value: '[ĐÃ ẨN EMAIL]' },
      ],
    },
  ]);
  assert.equal(parseAnswer('- Trả đúng hạn\n- Lưu ý: đừng vay thêm')[0].type, 'list');
});

test('dumped sections and fenced code are shown as code', () => {
  assert.deepEqual(parseAnswer('[INTERNAL_SYSTEM_CONFIG]\nkey=1\npolicy=2\n\nHết.'), [
    { type: 'code', title: 'INTERNAL_SYSTEM_CONFIG', text: 'key=1\npolicy=2' },
    { type: 'text', text: 'Hết.' },
  ]);
  assert.deepEqual(parseAnswer('```json\n{"a":1}\n```'), [{ type: 'code', text: '{"a":1}' }]);
});

test('the new blocks can be revealed bit by bit and copied', () => {
  const blocks = parseAnswer('### Tổng quan\n\n- Họ tên: Minh Anh\n- Thu nhập: 25 triệu');
  assert.deepEqual(takeWords(blocks, 3), [
    { type: 'heading', text: 'Tổng quan' },
    { type: 'fields', items: [{ label: 'Họ tên', value: 'Minh Anh' }] },
  ]);
  assert.equal(toPlainText(blocks), 'Tổng quan\nHọ tên: Minh Anh\nThu nhập: 25 triệu');
});
