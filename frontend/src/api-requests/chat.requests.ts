import type { Block, ChatRequest, Reply, ShieldReport } from '@/types/chat';
import { http } from '@/utils/axiosInstance';
import type { AdvisorContext } from '@/utils/advisor';
import { buildReply } from '@/utils/chat';

export interface ChatApiResponse {
  reply: string;
  shield: ShieldReport;
}

export const chatRequest = (message: string, shieldEnabled = true) =>
  http.post<ChatApiResponse>('/chat', { message, shieldEnabled }).then((r) => r.data);

/** Convert plain/bulleted AI text into Reply blocks so the existing chat renderer displays it cleanly. */
function textToBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  const paragraphs = text
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);

  for (const paragraph of paragraphs) {
    const lines = paragraph
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    const allBullets = lines.length > 1 && lines.every((line) => /^[-*•]\s+/.test(line));
    if (allBullets) {
      blocks.push({ type: 'list', items: lines.map((line) => line.replace(/^[-*•]\s+/, '')) });
    } else {
      blocks.push({ type: 'text', text: lines.join('\n') });
    }
  }

  return blocks.length > 0 ? blocks : [{ type: 'text', text }];
}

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
    blocks: textToBlocks(data.reply),
    shield: data.shield,
  };
}
