import { ArrowLeft, Search, SquarePen } from 'lucide-react';
import { useState } from 'react';
import IconButton from '@/components/ui/IconButton';
import type { Chat } from '@/hooks/useChat';
import { cn } from '@/lib/utils';
import ConversationList, { UndoRemoved } from './ConversationList';

interface ChatHistoryProps {
  chat: Chat;
  onBack: () => void;
  onNew: () => void;
  className?: string;
}

/** The history laid over the conversation, where there is no room beside it. */
export default function ChatHistory({ chat, onBack, onNew, className }: ChatHistoryProps) {
  const [query, setQuery] = useState('');

  return (
    <div
      data-tone="paper"
      className={cn('absolute inset-0 z-10 flex flex-col max-sm:pt-[env(safe-area-inset-top)]', className)}
    >
      <header className="flex items-center gap-1.5 px-3 pt-2.5 pb-1.5">
        <IconButton icon={ArrowLeft} label="Quay lại" autoFocus onClick={onBack} />
        <h2 className="text-ink flex-1 text-base font-semibold">Lịch sử trò chuyện</h2>
        <IconButton icon={SquarePen} label="Cuộc trò chuyện mới" onClick={onNew} />
      </header>
      <label className="bg-ice focus-within:ring-cobalt mx-4 mt-1 mb-2 flex h-10.5 items-center gap-2.25 rounded-xl px-3 focus-within:ring-2">
        <Search size={16} aria-hidden />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Tìm trong lịch sử"
          aria-label="Tìm trong lịch sử"
          className="text-ink placeholder:text-placeholder w-full bg-transparent outline-none"
        />
      </label>
      <div className="flex-1 overflow-y-auto overscroll-contain px-2.5 pb-3.5">
        <ConversationList chat={chat} query={query} onOpen={onBack} />
      </div>
      <UndoRemoved chat={chat} className="absolute inset-x-3.5 bottom-3.5" />
    </div>
  );
}
