import { env } from '../configs/env.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { HttpError } from '../utils/errors.js';

// Cửa duy nhất để backend gọi AI server (Python).
async function callAI<T>(path: string, body: unknown): Promise<T> {
  try {
    const res = await fetch(`${env.AI_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) throw new Error(`AI server ${res.status}: ${await res.text()}`);
    return (await res.json()) as T;
  } catch (err) {
    console.error(err);
    throw new HttpError(HTTP_STATUS.BAD_GATEWAY, 'Trợ lý AI đang bận. Vui lòng thử lại.');
  }
}

export interface AiChatInput {
  message: string;
  systemPrompt: string;
  context: string;
  shieldEnabled: boolean;
}

export interface AiChatOutput {
  reply: string;
  provider: string;
}

export const aiService = {
  chat: ({ message, systemPrompt, context, shieldEnabled }: AiChatInput) =>
    callAI<AiChatOutput>('/chat', {
      message,
      system_prompt: systemPrompt,
      context,
      shield_enabled: shieldEnabled,
    }),
};
