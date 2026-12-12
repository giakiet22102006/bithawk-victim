import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isSplashDue } from './splash.ts';

const NOW = 1_797_000_000_000;
const MINUTE = 60 * 1000;

test('the splash screen comes back after 30 minutes, not before', () => {
  assert.equal(isSplashDue(String(NOW - 29 * MINUTE), NOW), false);
  assert.equal(isSplashDue(String(NOW - 30 * MINUTE), NOW), true);
});

test('a first visit or a broken value shows it', () => {
  assert.equal(isSplashDue(null, NOW), true);
  assert.equal(isSplashDue('abc', NOW), true);
});
