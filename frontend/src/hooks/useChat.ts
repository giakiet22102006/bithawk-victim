import { useEffect, useState } from 'react';
import { replyRequest } from '@/api-requests/chat.requests';
import type { BotMessage, ChatMessage, ChatRequest, Conversation, Reply, TopicId } from '@/types/chat';
import { countWords, getQuestion } from '@/utils/chat';
import { loadChats, saveChats } from '@/utils/chatStorage';
import type { RateTerms } from '@/utils/finance';

const THINKING_MS = 700;
const WORD_MS = 28;
const UNDO_MS = 4000;

/* `randomUUID` is missing on plain http, such as a phone opening the dev server. */
const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const toPending = (request: ChatRequest): BotMessage => ({
  id: newId(),
  role: 'bot',
  status: 'pending',
  time: new Date().toISOString(),
  request,
  shown: 0,
});

interface ChatOptions {
  /** Where answers come from. */
  reply?: (request: ChatRequest) => Promise<Reply>;
  /** Carries out a proposed plan change. Without it, answers never propose one. */
  onAccept?: (extraPayment: number) => Promise<void>;
  /** Shown while an answer is on its way. */
  thinkingLabel?: string;
}

/** A visitor's conversations and the answer being written. */
export function useChat(storageKey: string, options: ChatOptions = {}) {
  const { reply: getReply = replyRequest, onAccept, thinkingLabel = 'Đang nghĩ' } = options;
  const [chats, setChats] = useState(() => loadChats(storageKey));
  const [currentId, setCurrentId] = useState(newId);
  const [removed, setRemoved] = useState<Conversation>();

  const messages = chats.find(({ id }) => id === currentId)?.messages ?? [];
  const last = messages.at(-1);
  const writing = last?.role === 'bot' && (last.status === 'pending' || last.status === 'streaming') ? last : undefined;

  /* A conversation is in the history exactly while it has messages. */
  const setMessages = (next: ChatMessage[]) =>
    setChats((all) => {
      const others = all.filter(({ id }) => id !== currentId);
      const question = next.find((message) => message.role === 'user');
      if (!question) return others;
      return [{ id: currentId, title: question.text, updatedAt: new Date().toISOString(), messages: next }, ...others];
    });

  const patch = (messageId: string, changes: Partial<BotMessage>) =>
    setChats((all) =>
      all.map((chat) => ({
        ...chat,
        messages: chat.messages.map((message) =>
          message.id === messageId && message.role === 'bot' ? { ...message, ...changes } : message,
        ),
      })),
    );

  useEffect(() => {
    if (writing?.status !== 'pending') return;
    let isCancelled = false;
    const thinking = new Promise((resolve) => setTimeout(resolve, THINKING_MS));
    Promise.all([getReply(writing.request), thinking]).then(
      ([reply]) => {
        if (isCancelled) return;
        const isInstant = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        patch(writing.id, { reply, status: isInstant ? 'done' : 'streaming' });
      },
      () => !isCancelled && patch(writing.id, { status: 'error' }),
    );
    return () => {
      isCancelled = true;
    };
    /* Only a new question asks again, not a new way of answering it. */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [writing]);

  useEffect(() => {
    if (writing?.status !== 'streaming' || !writing.reply) return;
    const total = countWords(writing.reply.blocks);
    const timer = setTimeout(
      () => patch(writing.id, writing.shown < total ? { shown: writing.shown + 1 } : { status: 'done' }),
      WORD_MS,
    );
    return () => clearTimeout(timer);
  }, [writing]);

  /* Not on every revealed word. */
  useEffect(() => {
    if (writing?.status !== 'streaming') saveChats(storageKey, chats);
  }, [storageKey, chats, writing?.status]);

  /* The offer to undo a deletion lapses. */
  useEffect(() => {
    if (!removed) return;
    const timer = setTimeout(() => setRemoved(undefined), UNDO_MS);
    return () => clearTimeout(timer);
  }, [removed]);

  const stop = () => {
    if (writing) patch(writing.id, { status: 'stopped' });
  };

  const ask = (question: string, topic?: TopicId) => {
    const text = question.trim();
    if (!text || writing) return;
    setMessages([...messages, { id: newId(), role: 'user', text }, toPending({ question: text, topic })]);
  };

  return {
    chats,
    currentId,
    messages,
    isWriting: Boolean(writing),
    removed,
    ask,
    stop,
    askTopic: (topic: TopicId) => ask(getQuestion(topic), topic),
    thinkingLabel,
    /** Says yes to a proposal: carried out first, so a failure leaves it open. */
    accept: async (messageId: string, extraPayment: number) => {
      if (!onAccept) return;
      await onAccept(extraPayment);
      patch(messageId, { decision: 'yes' });
    },
    decline: (messageId: string) => patch(messageId, { decision: 'no' }),
    calculate: (loan: RateTerms) => {
      if (!writing) setMessages([...messages, toPending({ question: '', loan })]);
    },
    retry: (messageId: string) => {
      const index = messages.findIndex(({ id }) => id === messageId);
      const message = messages[index];
      if (writing || message?.role !== 'bot') return;
      setMessages([...messages.slice(0, index), toPending(message.request)]);
    },
    /** Takes a question back so it can be rewritten. */
    withdraw: (messageId: string) => {
      stop();
      setMessages(
        messages.slice(
          0,
          messages.findIndex(({ id }) => id === messageId),
        ),
      );
    },
    vote: (messageId: string, vote: BotMessage['vote']) => patch(messageId, { vote, hasReason: false }),
    giveReason: (messageId: string) => patch(messageId, { hasReason: true }),
    start: () => {
      stop();
      setCurrentId(newId());
    },
    open: (chatId: string) => {
      stop();
      setCurrentId(chatId);
    },
    remove: (chatId: string) => {
      setRemoved(chats.find(({ id }) => id === chatId));
      setChats((all) => all.filter(({ id }) => id !== chatId));
      if (chatId === currentId) setCurrentId(newId());
    },
    restore: () => {
      if (removed) setChats((all) => [removed, ...all]);
      setRemoved(undefined);
    },
  };
}

export type Chat = ReturnType<typeof useChat>;
