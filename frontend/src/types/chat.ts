import type { RateTerms } from '@/utils/finance';

/** Topics anyone can ask about, on the home page and in the app. */
export type GeneralTopicId = 'rate' | 'order' | 'safe' | 'late' | 'lock' | 'calc';
/** Questions about the signed-in user's own debts. */
export type AdvisorTopicId = 'cost' | 'date' | 'extra' | 'due' | 'ratio';
export type TopicId = GeneralTopicId | AdvisorTopicId;

/** Text may mark bold runs with `**`. */
export type Block =
  | { type: 'text'; text: string }
  | { type: 'list'; isOrdered?: boolean; items: string[] }
  | { type: 'heading'; text: string }
  /** A tip set apart from the answer. */
  | { type: 'note'; text: string }
  | { type: 'fields'; items: { label: string; value: string }[] }
  | { type: 'code'; title?: string; text: string }
  /** The true-rate statement of one loan, amounts in VND. */
  | { type: 'statement'; loan: RateTerms }
  /** Amounts side by side, largest first, in VND. */
  | { type: 'bars'; items: { label: string; amount: number }[] }
  | { type: 'rows'; items: { label: string; note: string; amount: number }[] }
  /** One headline answer. */
  | { type: 'figure'; title: string; note: string }
  /** A change to the plan that waits for the user's yes. Amounts in VND a month. */
  | { type: 'proposal'; from: number; to: number; monthlyTotal: number; incomeShare?: number };

export type ShieldDecision = 'allow' | 'mask' | 'block' | 'bypassed' | 'leaked';

export interface ShieldReport {
  enabled: boolean;
  decision: ShieldDecision;
  rule?: string;
  owasp?: string[];
  reason?: string;
  maskedCount: number;
  latencyMs: number;
  provider?: string;
}

export interface Reply {
  blocks: Block[];
  /** Buttons under the answer. */
  actions?: ('calc' | 'start')[];
  followUps?: TopicId[];
  hasRateForm?: boolean;
  /** BitHawk Shield verdict returned by POST /api/v1/chat. */
  shield?: ShieldReport;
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
  /** What the user said to the proposal in this answer. */
  decision?: 'yes' | 'no';
}

export type ChatMessage = UserMessage | BotMessage;

export interface Conversation {
  id: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
}
