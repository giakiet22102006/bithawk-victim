import type { ChatRequest, Reply, ShieldReport } from '@/types/chat';
import { http } from '@/utils/axiosInstance';
import type { AdvisorContext } from '@/utils/advisor';
import { buildReply } from '@/utils/chat';
import { parseAnswer } from '@/utils/markdown';

export interface ChatApiResponse {
  reply: string;
  shield: ShieldReport;
}

export const chatRequest = (message: string, shieldEnabled = true) =>
  http.post<ChatApiResponse>('/chat', { message, shieldEnabled }).then((r) => r.data);

/**
 * Guest home page assistant stays scripted because POST /api/v1/chat requires a signed-in session.
 */
export async function replyRequest(request: ChatRequest): Promise<Reply> {
  if (!navigator.onLine) throw new Error('offline');
  return buildReply(request);
}

/**
 * Signed-in assistant: interactive rate calculator stays local for exact maths,
 * while every chat message goes to the real backend AI + BitHawk Shield pipeline.
 */
export async function advisorRequest(
  request: ChatRequest,
  _context: AdvisorContext,
  options: { shieldEnabled?: boolean } = {},
): Promise<Reply> {
  if (!navigator.onLine) throw new Error('offline');
  if (request.loan) return buildReply(request);

  const data = await chatRequest(request.question, options.shieldEnabled ?? true);
  return {
    blocks: parseAnswer(data.reply),
    shield: data.shield,
  };
}
