import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import type { PublicUser } from '../repositories/user.repository.js';
import { aiService } from './ai.service.js';
import { BitHawkApiError, bithawkApi } from './bithawkApi.service.js';
import { chatService } from './chat.service.js';

const user: PublicUser = { id: 'u1', name: 'Test', email: 't@finsight.test', monthlyIncome: null, extraPayment: 0 };

test('Shield on blocks without calling the AI when BitHawk cannot vouch for the request', async (t) => {
  const ai = t.mock.method(aiService, 'chat', async () => assert.fail('AI must not be called'));
  const configured = mock.method(bithawkApi, 'isConfigured', () => false);
  t.after(() => mock.restoreAll());

  const missing = await chatService.reply(user, 'hi', true);
  assert.equal(missing.shield.decision, 'block');
  assert.equal(missing.shield.rule, 'bithawk.api.missing_key');

  configured.mock.mockImplementation(() => true);
  t.mock.method(bithawkApi, 'protectInput', async () => {
    throw new BitHawkApiError(401, 'authentication_error', 'Invalid or disabled API key.');
  });
  const rejected = await chatService.reply(user, 'hi', true);
  assert.equal(rejected.shield.decision, 'block');
  assert.equal(rejected.shield.rule, 'bithawk.api.error_401');
  assert.equal(ai.mock.callCount(), 0);
});

test('Shield on does not report a non-BitHawk failure as a BitHawk one', async (t) => {
  t.mock.method(bithawkApi, 'isConfigured', () => true);
  t.mock.method(bithawkApi, 'protectInput', async () => {
    throw new Error('boom');
  });

  await assert.rejects(() => chatService.reply(user, 'hi', true), /boom/);
});
