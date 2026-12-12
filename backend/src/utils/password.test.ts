import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hashPassword, verifyPassword } from './password.js';

test('a password matches its own hash only', async () => {
  const hash = await hashPassword('finsight2026');
  assert.equal(await verifyPassword('finsight2026', hash), true);
  assert.equal(await verifyPassword('finsight2027', hash), false);
});

test('the same password never hashes to the same value and is not stored in it', async () => {
  const [first, second] = await Promise.all([hashPassword('finsight2026'), hashPassword('finsight2026')]);
  assert.notEqual(first, second);
  assert.ok(!first.includes('finsight2026'));
});

test('composed and decomposed Vietnamese accents count as the same password', async () => {
  const hash = await hashPassword('mậtkhẩu123'.normalize('NFC'));
  assert.equal(await verifyPassword('mậtkhẩu123'.normalize('NFD'), hash), true);
});
