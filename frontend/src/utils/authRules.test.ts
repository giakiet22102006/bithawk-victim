import assert from 'node:assert/strict';
import { test } from 'node:test';
import { authRules, getGivenName } from './authRules.ts';

test('email needs a name, a domain and an ending', () => {
  for (const email of ['lan@email.com', ' lan.tran+vay@mail.edu.vn ']) assert.equal(authRules.email(email), undefined);
  for (const email of ['', 'lan', 'lan@email', 'lan @email.com', 'lan@@email.com']) assert.ok(authRules.email(email));
});

test('a new password needs 8 characters with letters and digits', () => {
  for (const password of ['finsight2026', 'mậtkhẩu1']) assert.equal(authRules.newPassword(password), undefined);
  for (const password of ['', 'abc123', 'finsightfinsight', '1234567890']) assert.ok(authRules.newPassword(password));
});

test('the given name is the last word', () => {
  assert.equal(getGivenName('  Trần Thị  Lan '), 'Lan');
  assert.equal(getGivenName('Lan'), 'Lan');
});
