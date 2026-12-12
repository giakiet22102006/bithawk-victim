import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { createApp } from './app.js';

/* None of these requests reaches the database. */
const server = createApp({ webDir: path.join(import.meta.dirname, '__fixtures__/web') }).listen(0, '127.0.0.1');
let base = '';

before(async () => {
  if (!server.listening) await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
after(() => void server.close());

const post = (url: string, body: unknown, headers: Record<string, string> = {}) =>
  fetch(base + url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });

test('every page of the app gets the built page', async () => {
  for (const url of ['/', '/dashboard', '/debts/abc']) {
    const res = await fetch(base + url);
    assert.equal(res.status, 200, url);
    assert.match(await res.text(), /fixture page/, url);
  }
});

test('a missing API route or asset is a 404, not the page', async () => {
  const api = await fetch(`${base}/api/v1/nothing`);
  assert.equal(api.status, 404);
  assert.ok((await api.json()).error.message);
  assert.equal((await fetch(`${base}/assets/gone.js`)).status, 404);
});

test('assets are kept by browsers and the preview picture is open to other sites', async () => {
  assert.match((await fetch(`${base}/assets/app.js`)).headers.get('cache-control') ?? '', /immutable/);
  assert.equal((await fetch(`${base}/og.jpg`)).headers.get('cross-origin-resource-policy'), 'cross-origin');
});

test('the chat is for signed-in people only', async () => {
  assert.equal((await post('/api/v1/chat', { message: 'hi' })).status, 401);
});

test('visitors behind the tunnel are limited one by one', async () => {
  const from = (ip: string) => post('/api/v1/auth/login', {}, { 'X-Forwarded-For': ip });
  for (let i = 0; i < 20; i++) assert.equal((await from('203.0.113.1')).status, 400);
  assert.equal((await from('203.0.113.1')).status, 429);
  assert.equal((await from('203.0.113.2')).status, 400);
});
