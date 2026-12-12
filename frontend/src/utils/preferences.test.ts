import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isDueSoon } from './dueText.ts';
import { parsePreferences, savePreferences } from './preferences.ts';

const DEFAULTS = { reminderDays: 3, isSplashOn: true };

test('saved choices are read back', () => {
  assert.deepEqual(parsePreferences('{"reminderDays":7,"isSplashOn":false}'), {
    reminderDays: 7,
    isSplashOn: false,
  });
});

test('nothing, rubbish or a made-up value falls back to the default', () => {
  for (const saved of [null, 'abc', 'null', '{"reminderDays":30,"isSplashOn":"no"}']) {
    assert.deepEqual(parsePreferences(saved), DEFAULTS, String(saved));
  }
});

test('the chosen number of days decides what counts as soon', () => {
  const store = new Map<string, string>();
  Object.assign(globalThis, {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
    },
  });
  const inSixDays = { date: new Date(2026, 11, 18), daysLeft: 6, isPaid: false };
  assert.equal(isDueSoon(inSixDays), false);
  savePreferences({ reminderDays: 7 });
  assert.equal(isDueSoon(inSixDays), true);
});
