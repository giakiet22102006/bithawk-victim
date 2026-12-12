import type { ChatMessage, Conversation } from '../types/chat';

const MAX_SAVED = 30;

/** Where an account's two chats are kept: the one on the home page and the assistant in the app. */
export const getChatKeys = (userId: string) => ({
  widget: `finsight_chat:${userId}`,
  assistant: `finsight_advisor:${userId}`,
});

const isConversation = (value: unknown): value is Conversation => {
  const chat = value as Partial<Conversation> | null;
  return typeof chat?.id === 'string' && typeof chat.title === 'string' && Array.isArray(chat.messages);
};

/** An answer cut off by closing the page stays as far as it got. */
const settle = (message: ChatMessage): ChatMessage =>
  message.role === 'bot' && (message.status === 'pending' || message.status === 'streaming')
    ? { ...message, status: 'stopped' }
    : message;

/** History lives in this browser only. Anything unreadable counts as no history. */
export function loadChats(key: string): Conversation[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    if (!Array.isArray(saved)) return [];
    return saved.filter(isConversation).map((chat) => ({ ...chat, messages: chat.messages.map(settle) }));
  } catch {
    return [];
  }
}

export function saveChats(key: string, chats: Conversation[]) {
  const newest = [...chats].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, MAX_SAVED);
  try {
    localStorage.setItem(key, JSON.stringify(newest));
  } catch {
    /* Storage is full or blocked: the chat still works, it is just not remembered. */
  }
}
