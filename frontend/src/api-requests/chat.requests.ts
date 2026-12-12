import type { ChatRequest, Reply } from '@/types/chat';
import { http } from '@/utils/axiosInstance';
import { buildReply } from '@/utils/chat';

export const chatRequest = (message: string) => http.post<{ reply: string }>('/chat', { message }).then((r) => r.data);

/**
 * The one place the assistant's answers come from. They are scripted for now: to connect an AI, call `chatRequest` here
 * and turn its text into blocks.
 */
export async function replyRequest(request: ChatRequest): Promise<Reply> {
  if (!navigator.onLine) throw new Error('offline');
  return buildReply(request);
}
