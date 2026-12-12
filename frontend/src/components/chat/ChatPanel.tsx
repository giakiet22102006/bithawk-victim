import { WifiOff } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { SITE_NAME } from '@/constants/site';
import type { Chat } from '@/hooks/useChat';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useOnline } from '@/hooks/useOnline';
import { cn } from '@/lib/utils';
import ChatComposer from './ChatComposer';
import ChatHeader from './ChatHeader';
import ChatHistory from './ChatHistory';
import ChatMessages from './ChatMessages';
import ChatWelcome from './ChatWelcome';

interface ChatPanelProps {
  chat: Chat;
  /** Given name of the signed-in visitor. */
  userName?: string;
  onClose: () => void;
}

/** A floating panel on larger screens, a full-screen modal on phones. */
export default function ChatPanel({ chat, userName, onClose }: ChatPanelProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const isPhone = useMediaQuery('(max-width: 639px)');
  const isOnline = useOnline();
  const [draft, setDraft] = useState('');
  const [isWide, setIsWide] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const isFresh = chat.messages.length === 0;

  useEffect(() => {
    const element = dialog.current;
    if (isPhone) element?.showModal();
    else {
      element?.show();
      /* Not on phones, where the keyboard would cover the suggestions. */
      input.current?.focus({ preventScroll: true });
    }
    return () => element?.close();
  }, [isPhone]);

  /*
   * Suggestions, history rows and retry buttons vanish once pressed. Keep focus inside the panel then, or Esc and the
   * keyboard would be left on the page behind it.
   */
  const lastMessageId = chat.messages.at(-1)?.id;
  useEffect(() => {
    const active = document.activeElement;
    if (active !== document.body && active !== dialog.current) return;
    if (isHistoryOpen) dialog.current?.focus({ preventScroll: true });
    else if (!isPhone) input.current?.focus({ preventScroll: true });
  }, [lastMessageId, chat.isWriting, chat.chats.length, isHistoryOpen, isPhone]);

  const stepBack = () => (isHistoryOpen ? setIsHistoryOpen(false) : onClose());

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    stepBack();
  };

  const startAgain = () => {
    chat.start();
    setIsHistoryOpen(false);
    setDraft('');
  };

  const send = () => {
    if (chat.isWriting || !isOnline || !draft.trim()) return;
    chat.ask(draft);
    setDraft('');
  };

  return (
    <dialog
      ref={dialog}
      tabIndex={-1}
      data-tone="paper"
      aria-label={`Trợ lý ${SITE_NAME}`}
      onKeyDown={onKeyDown}
      onCancel={(event) => {
        event.preventDefault();
        stepBack();
      }}
      className={cn(
        'animate-pop rounded-panel outline-none shadow-float fixed inset-auto right-5 bottom-4 z-40 m-0 flex h-[min(46.25rem,100dvh-2rem)] max-h-none w-103 max-w-none origin-bottom-right flex-col overflow-hidden border-0 p-0',
        isWide && 'h-[calc(100dvh-2rem)] w-[min(48.75rem,100vw-2.5rem)]',
        'max-sm:inset-0 max-sm:h-dvh max-sm:w-full max-sm:rounded-none',
      )}
    >
      <div inert={isHistoryOpen} className="flex min-h-0 flex-1 flex-col">
        <ChatHeader
          isFresh={isFresh}
          userName={userName}
          status={!isOnline ? 'offline' : chat.isWriting ? 'writing' : 'ready'}
          isWide={isWide}
          onToggleWide={() => setIsWide(!isWide)}
          onHistory={() => setIsHistoryOpen(true)}
          onNew={startAgain}
          onClose={onClose}
        />
        {!isOnline && (
          <p
            role="status"
            className="flex items-center gap-2.25 bg-[#ffeccd] px-4.5 py-2.25 text-sm font-medium text-[#6b4000]"
          >
            <WifiOff size={16} aria-hidden className="shrink-0" />
            Mất kết nối. Bạn gửi lại khi có mạng nhé.
          </p>
        )}
        {isFresh ? (
          <ChatWelcome onPick={chat.askTopic} />
        ) : (
          <ChatMessages
            key={chat.currentId}
            chat={chat}
            onEdit={(messageId, text) => {
              chat.withdraw(messageId);
              setDraft(text);
              input.current?.focus();
            }}
          />
        )}
        <ChatComposer
          ref={input}
          value={draft}
          onChange={setDraft}
          onSend={send}
          onStop={chat.stop}
          isWriting={chat.isWriting}
          isOnline={isOnline}
        />
      </div>
      {isHistoryOpen && <ChatHistory chat={chat} onBack={() => setIsHistoryOpen(false)} onNew={startAgain} />}
    </dialog>
  );
}
