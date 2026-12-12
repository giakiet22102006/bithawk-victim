import { ArrowDown, Pencil } from 'lucide-react';
import { useLayoutEffect, useRef, useState } from 'react';
import IconButton from '@/components/ui/IconButton';
import type { Chat } from '@/hooks/useChat';
import { useToday } from '@/hooks/useToday';
import { countDays, formatDate } from '@/utils/date';
import BotReply from './BotReply';

const NEAR_END = 60;

interface ChatMessagesProps {
  chat: Chat;
  onEdit: (messageId: string, text: string) => void;
}

export default function ChatMessages({ chat, onEdit }: ChatMessagesProps) {
  const { messages, isWriting } = chat;
  const today = useToday();
  const scroller = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLDivElement>(null);
  /* Once the reader scrolls on their own, the answer stops pulling the view. */
  const isPinned = useRef(true);
  const [isAway, setIsAway] = useState(false);

  const lastQuestion = messages.findLast((message) => message.role === 'user');
  const started = chat.chats.find(({ id }) => id === chat.currentId)?.updatedAt;
  const isOlder = started !== undefined && countDays(new Date(started), today) > 0;

  const watch = () => {
    const element = scroller.current;
    if (element) setIsAway(element.scrollHeight - element.scrollTop - element.clientHeight > NEAR_END);
  };

  useLayoutEffect(() => {
    isPinned.current = true;
  }, [messages.length]);

  /* Follow the answer down, but never push the question that started it out of view. */
  useLayoutEffect(() => {
    const element = scroller.current;
    const list = log.current;
    if (!element || !list) return;
    if (isPinned.current) {
      const last = messages.at(-1);
      const anchor =
        last?.role === 'bot' && last.request.loan
          ? (list.lastElementChild as HTMLElement | null)
          : [...list.querySelectorAll<HTMLElement>('[data-question]')].at(-1);
      const top = anchor ? list.offsetTop + anchor.offsetTop - 12 : element.scrollHeight;
      element.scrollTop = Math.min(element.scrollHeight - element.clientHeight, top);
    }
    watch();
  }, [messages]);

  const unpin = () => {
    isPinned.current = false;
  };

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div
        ref={scroller}
        onScroll={watch}
        onWheel={unpin}
        onTouchMove={unpin}
        className="relative flex-1 overflow-y-auto overscroll-contain px-4.5 pt-4 pb-2 text-[0.9375rem]"
      >
        <div ref={log} role="log" aria-busy={isWriting} className="relative mx-auto max-w-160">
          <p className="mb-3.5 text-center text-[0.8125rem]">{isOlder ? formatDate(new Date(started)) : 'Hôm nay'}</p>
          {messages.map((message, index) =>
            message.role === 'user' ? (
              <div key={message.id} data-question className="animate-pop mb-4 flex flex-col items-end">
                <p className="bg-cobalt max-w-[84%] rounded-[18px_18px_4px_18px] px-3.75 py-2.5 wrap-anywhere whitespace-pre-wrap text-white">
                  {message.text}
                </p>
                {message === lastQuestion && !isWriting && (
                  <IconButton
                    icon={Pencil}
                    iconSize={15}
                    label="Sửa câu hỏi"
                    className="-mr-1.5 size-8.5 text-[#6b789f]"
                    onClick={() => onEdit(message.id, message.text)}
                  />
                )}
              </div>
            ) : (
              <BotReply key={message.id} message={message} isLast={index === messages.length - 1} chat={chat} />
            ),
          )}
        </div>
      </div>
      {isAway && (
        <button
          type="button"
          aria-label="Xuống tin mới nhất"
          onClick={() => scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' })}
          className="text-cobalt absolute bottom-2 left-1/2 grid size-9.5 -translate-x-1/2 cursor-pointer place-items-center rounded-full bg-white shadow-[0_8px_20px_-6px_rgb(11_20_51/0.35),0_0_0_1px_var(--color-line)]"
        >
          <ArrowDown size={18} aria-hidden />
        </button>
      )}
    </div>
  );
}
