import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BitHawkApiError, createBitHawkApiClient } from './bithawkApi.service.js';

function jsonResponse(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', ...headers },
  });
}

test('isConfigured requires both baseUrl and apiKey', () => {
  assert.equal(createBitHawkApiClient({ baseUrl: 'http://localhost:4000', apiKey: '' }).isConfigured(), false);
  assert.equal(createBitHawkApiClient({ baseUrl: '', apiKey: 'sk-bh-test' }).isConfigured(), false);
  assert.equal(
    createBitHawkApiClient({ baseUrl: 'http://localhost:4000/', apiKey: 'sk-bh-test' }).isConfigured(),
    true,
  );
});

test('reuses one Shield session per user and isolates distinct users', async () => {
  const calls: { url: string; key: string | null }[] = [];
  let seq = 0;

  const client = createBitHawkApiClient({
    baseUrl: 'http://localhost:4000/',
    apiKey: 'sk-bh-demo',
    fetchFn: (async (input, init) => {
      const url = String(input);
      const headers = new Headers(init?.headers);
      calls.push({ url, key: headers.get('x-api-key') });
      if (url.endsWith('/api/v1/shield/sessions')) {
        seq += 1;
        return jsonResponse({ id: `sess_${seq}`, expires_at: '2026-12-13T02:00:00.000Z' }, 201);
      }
      if (url.endsWith('/input')) {
        return jsonResponse({ text: 'masked-in', findings: [{ type: 'PHONE', category: 'PII', start: 0, end: 10 }] });
      }
      if (url.endsWith('/output')) {
        return jsonResponse({ text: 'safe-out', blocked: false, findings: [] });
      }
      return jsonResponse({ error: { type: 'not_found_error', message: 'unexpected' } }, 404);
    }) as typeof fetch,
  });

  const first = await client.protectInput('user-1', '0912345678');
  assert.equal(first.text, 'masked-in');
  const out = await client.protectOutput('user-1', 'reply');
  assert.equal(out.text, 'safe-out');
  await client.protectInput('user-2', 'hi');

  assert.deepEqual(
    calls.map((c) => c.url),
    [
      'http://localhost:4000/api/v1/shield/sessions',
      'http://localhost:4000/api/v1/shield/sessions/sess_1/input',
      'http://localhost:4000/api/v1/shield/sessions/sess_1/output',
      'http://localhost:4000/api/v1/shield/sessions',
      'http://localhost:4000/api/v1/shield/sessions/sess_2/input',
    ],
  );
  assert.ok(calls.every((c) => c.key === 'sk-bh-demo'));
});

test('recreates session automatically once on 404 session expiration', async () => {
  let created = 0;
  let inputAttempts = 0;

  const client = createBitHawkApiClient({
    baseUrl: 'http://localhost:4000',
    apiKey: 'sk-bh-demo',
    fetchFn: (async (input) => {
      const url = String(input);
      if (url.endsWith('/shield/sessions')) {
        created += 1;
        return jsonResponse({ id: `sess_${created}`, expires_at: '2026-12-13T02:00:00.000Z' }, 201);
      }
      if (url.endsWith('/input')) {
        inputAttempts += 1;
        if (inputAttempts === 1) {
          return jsonResponse({ error: { type: 'not_found_error', message: 'Session expired' } }, 404);
        }
        return jsonResponse({ text: 'recovered', findings: [] });
      }
      return jsonResponse({}, 500);
    }) as typeof fetch,
  });

  const res = await client.protectInput('user-1', 'hello');
  assert.equal(res.text, 'recovered');
  assert.equal(created, 2);
  assert.equal(inputAttempts, 2);
});

test('throws typed BitHawkApiError when API key is rejected (401)', async () => {
  const client = createBitHawkApiClient({
    baseUrl: 'http://localhost:4000',
    apiKey: 'sk-bh-disabled',
    fetchFn: (async () =>
      jsonResponse(
        { error: { type: 'authentication_error', message: 'Invalid or disabled API key.' } },
        401,
        { 'request-id': 'req_abc123' },
      )) as typeof fetch,
  });

  await assert.rejects(
    () => client.protectInput('user-1', 'hello'),
    (err: unknown) => {
      assert.ok(err instanceof BitHawkApiError);
      assert.equal(err.status, 401);
      assert.equal(err.errorType, 'authentication_error');
      assert.equal(err.requestId, 'req_abc123');
      return true;
    },
  );
});

test('reports an unreachable server or a non-JSON answer as BitHawkApiError', async () => {
  const fetchFns = [
    async () => {
      throw new TypeError('fetch failed');
    },
    async () => new Response('<!doctype html>', { status: 200 }),
  ];
  for (const fetchFn of fetchFns) {
    const client = createBitHawkApiClient({ baseUrl: 'http://x', apiKey: 'k', fetchFn: fetchFn as typeof fetch });
    await assert.rejects(() => client.protectInput('user-1', 'hello'), BitHawkApiError);
  }
});
