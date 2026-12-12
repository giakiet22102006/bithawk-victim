import type { RateTerms } from '@/utils/finance';

export type TopicId = 'rate' | 'order' | 'safe' | 'late' | 'lock' | 'calc';

/** Text may mark bold runs with `**`. */
export type Block =
  | { type: 'text'; text: string }
  | { type: 'list'; isOrdered?: boolean; items: string[] }
  /** The true-rate statement of one loan, amounts in VND. */
  | { type: 'statement'; loan: RateTerms };

export interface Reply {
  blocks: Block[];
  /** Buttons under the answer. */
  actions?: ('calc' | 'start')[];
  followUps?: TopicId[];
  hasRateForm?: boolean;
}

export interface ChatRequest {
  question: string;
  /** Set when the visitor picked a suggestion. */
  topic?: TopicId;
  /** Set when the visitor filled in the rate form. */
  loan?: RateTerms;
}

export interface UserMessage {
  id: string;
  role: 'user';
  text: string;
}

export type ReplyStatus = 'pending' | 'streaming' | 'done' | 'stopped' | 'error';

export interface BotMessage {
  id: string;
  role: 'bot';
  status: ReplyStatus;
  /** ISO time the answer started. */
  time: string;
  /** Kept so the question can be asked again. */
  request: ChatRequest;
  reply?: Reply;
  /** Words revealed so far. */
  shown: number;
  vote?: 'up' | 'down';
  hasReason?: boolean;
}

export type ChatMessage = UserMessage | BotMessage;

export interface Conversation {
  id: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
}
