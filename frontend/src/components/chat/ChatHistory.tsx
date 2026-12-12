import { ArrowLeft, Search, SquarePen, Trash2 } from 'lucide-react';
import { useState } from 'react';
import Hawk from '@/components/Hawk';
import IconButton from '@/components/ui/IconButton';
import type { Chat } from '@/hooks/useChat';
import { useToday } from '@/hooks/useToday';
import { cn } from '@/lib/utils';
import type { Conversation } from '@/types/chat';
import { groupByAge, toPlainText } from '@/utils/chat';

const getPreview = ({ messages }: Conversation) => {
  const answer = messages.findLast((message) => message.role === 'bot');
  return answer?.reply ? toPlainText(answer.reply.blocks).split('\n')[0] : '';
};

interface ChatHistoryProps {
  chat: Chat;
  onBack: () => void;
  onNew: () => void;
}

export default function ChatHistory({ chat, onBack, onNew }: ChatHistoryProps) {
  const today = useToday();
  const [query, setQuery] = useState('');
  const found = chat.chats.filter(({ title }) => title.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <div data-tone="paper" className="absolute inset-0 z-10 flex flex-col max-sm:pt-[env(safe-area-inset-top)]">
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
        {groupByAge(found, today).map(({ label, items }) => (
          <section key={label}>
            <h3 className="mx-2 mt-3 mb-1 text-[0.8125rem] font-semibold text-[#6b789f]">{label}</h3>
            <ul>
              {items.map((item) => (
                <li
                  key={item.id}
                  className={cn(
                    'hover:bg-ice flex items-center gap-1 rounded-[13px] pr-1',
                    item.id === chat.currentId && 'bg-ice',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => {
                      chat.open(item.id);
                      onBack();
                    }}
                    className="min-w-0 flex-1 cursor-pointer px-2.5 py-2.25 text-left leading-snug"
                  >
                    <span className="text-ink block truncate text-[0.9375rem] font-medium">{item.title}</span>
                    <span className="block truncate text-[0.8125rem]">{getPreview(item)}</span>
                  </button>
                  <IconButton
                    icon={Trash2}
                    iconSize={16}
                    label={`Xoá ${item.title}`}
                    className="hover:text-danger hover:bg-[#fdf1f0]"
                    onClick={() => chat.remove(item.id)}
                  />
                </li>
              ))}
            </ul>
          </section>
        ))}
        {found.length === 0 && (
          <div className="px-6 py-12 text-center">
            <Hawk shade="blue" className="mx-auto mb-3.5 w-18.5 opacity-55" />
            <p className="text-ink font-semibold">{query ? 'Không tìm thấy' : 'Chưa có cuộc trò chuyện nào'}</p>
            <p className="text-[0.9375rem]">
              {query ? 'Thử từ khoá khác.' : 'Câu hỏi của bạn sẽ được lưu trên máy này.'}
            </p>
          </div>
        )}
      </div>

      {chat.removed && (
        <p
          role="status"
          className="bg-night animate-pop absolute inset-x-3.5 bottom-3.5 flex items-center justify-between gap-3 rounded-[13px] px-4 py-2 text-sm text-[#dbe5ff]"
        >
          Đã xoá cuộc trò chuyện
          <button type="button" onClick={chat.restore} className="min-h-9 cursor-pointer font-semibold text-white">
            Hoàn tác
          </button>
        </p>
      )}
    </div>
  );
}
