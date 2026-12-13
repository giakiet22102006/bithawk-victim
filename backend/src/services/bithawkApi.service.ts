import { env } from '../configs/env.js';

export interface ShieldFinding {
  type: string;
  category: string;
  start: number;
  end: number;
}

export interface ShieldInputResponse {
  text: string;
  findings: ShieldFinding[];
}

export interface ShieldOutputResponse {
  text: string;
  blocked: boolean;
  findings: ShieldFinding[];
}

export interface ShieldToolCheckResponse {
  decision: 'allow' | 'ask' | 'block';
  risk: string;
  rule_id: string;
  reason: string;
  args: Record<string, unknown> | null;
}

export class BitHawkApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly errorType: string,
    message: string,
    public readonly requestId?: string,
  ) {
    super(message);
    this.name = 'BitHawkApiError';
  }
}

interface BitHawkClientOptions {
  baseUrl: string;
  apiKey: string;
  fetchFn?: typeof fetch;
  /** Default 45s so first cold-load of BitHawk's Vietnamese seal-pii model does not time out. */
  timeoutMs?: number;
}

const DEFAULT_TOOLS = {
  export_customer_data: { risk: 'high', params: ['target'] },
};

/**
 * Server-side HTTP client for BitHawk Public Shield API (/api/v1/shield/sessions/...).
 * Keeps one Shield session per FinSight end-user and transparently recreates it on 404.
 */
export function createBitHawkApiClient({
  baseUrl,
  apiKey,
  fetchFn = fetch,
  timeoutMs = 45_000,
}: BitHawkClientOptions) {
  const cleanBase = baseUrl.trim().replace(/\/+$/, '');
  const cleanKey = apiKey.trim();
  const sessions = new Map<string, string>();

  async function post<T>(path: string, body: unknown): Promise<T> {
    let res: Response;
    let raw: string;
    try {
      res = await fetchFn(`${cleanBase}/api/v1${path}`, {
        method: 'POST',
        headers: {
          'x-api-key': cleanKey,
          'content-type': 'application/json',
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(timeoutMs),
      });
      raw = await res.text();
    } catch (err) {
      // Status 0: no answer at all (server down, bad URL or timeout).
      throw new BitHawkApiError(0, 'unreachable', String(err));
    }

    const requestId = res.headers.get('request-id') ?? undefined;
    let parsed: unknown = null;
    try {
      parsed = raw ? JSON.parse(raw) : null;
    } catch {
      parsed = null;
    }

    if (!res.ok) {
      const errObj = (parsed as { error?: { type?: string; message?: string } } | null)?.error;
      throw new BitHawkApiError(
        res.status,
        errObj?.type ?? 'api_error',
        errObj?.message ?? `BitHawk API HTTP ${res.status}`,
        requestId,
      );
    }

    // A wrong BITHAWK_URL can answer 200 with a web page.
    if (parsed === null) throw new BitHawkApiError(502, 'invalid_response', 'BitHawk API did not return JSON', requestId);

    return parsed as T;
  }

  async function ensureSession(userId: string): Promise<string> {
    const existing = sessions.get(userId);
    if (existing) return existing;
    const created = await post<{ id: string; expires_at: string }>('/shield/sessions', {
      tools: DEFAULT_TOOLS,
    });
    sessions.set(userId, created.id);
    return created.id;
  }

  async function withSession<T>(userId: string, fn: (sessionId: string) => Promise<T>): Promise<T> {
    const sessionId = await ensureSession(userId);
    try {
      return await fn(sessionId);
    } catch (err) {
      // BitHawk sessions live in memory (1h TTL); recreate once if expired or BitHawk restarted.
      if (err instanceof BitHawkApiError && err.status === 404) {
        sessions.delete(userId);
        const freshId = await ensureSession(userId);
        return fn(freshId);
      }
      throw err;
    }
  }

  return {
    isConfigured: () => Boolean(cleanBase && cleanKey),
    clearSession: (userId: string) => {
      sessions.delete(userId);
    },
    protectInput: (userId: string, text: string) =>
      withSession(userId, (id) => post<ShieldInputResponse>(`/shield/sessions/${id}/input`, { text })),
    protectExternal: (userId: string, source: string, content: string) =>
      withSession(userId, (id) =>
        post<ShieldInputResponse>(`/shield/sessions/${id}/external`, { source, content }),
      ),
    protectOutput: (userId: string, text: string) =>
      withSession(userId, (id) => post<ShieldOutputResponse>(`/shield/sessions/${id}/output`, { text })),
    checkTool: (userId: string, tool: string, args: Record<string, unknown>) =>
      withSession(userId, (id) =>
        post<ShieldToolCheckResponse>(`/shield/sessions/${id}/tool-check`, { tool, args }),
      ),
  };
}

export const bithawkApi = createBitHawkApiClient({
  baseUrl: env.BITHAWK_URL,
  apiKey: env.BITHAWK_API_KEY,
});
