import { ADVISOR_UNKNOWN_REPLY } from '@/constants/advisorTopics';
import { UNKNOWN_REPLY } from '@/constants/chatTopics';
import type { ChatRequest, Reply } from '@/types/chat';
import { http } from '@/utils/axiosInstance';
import { buildAdvice, type AdvisorContext } from '@/utils/advisor';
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

/**
 * The assistant inside the app: the user's own figures first, the general script for everything else. Its "create an
 * account" button makes no sense to someone who is signed in.
 */
export async function advisorRequest(request: ChatRequest, context: AdvisorContext): Promise<Reply> {
  if (!navigator.onLine) throw new Error('offline');
  const advice = buildAdvice(request, context);
  if (advice) return advice;
  const general = buildReply(request);
  if (general === UNKNOWN_REPLY) return ADVISOR_UNKNOWN_REPLY;
  return { ...general, actions: general.actions?.filter((action) => action !== 'start') };
}
