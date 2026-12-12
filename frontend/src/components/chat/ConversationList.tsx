import { Trash2 } from 'lucide-react';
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

interface ConversationListProps {
  chat: Chat;
  /** Narrows the list by title. */
  query?: string;
  onOpen?: () => void;
  /** Titles only, for a narrow column. */
  isCompact?: boolean;
}

/** Past conversations, newest first. */
export default function ConversationList({ chat, query = '', onOpen, isCompact }: ConversationListProps) {
  const today = useToday();
  const found = chat.chats.filter(({ title }) => title.toLowerCase().includes(query.trim().toLowerCase()));

  if (found.length === 0) {
    return (
      <div className={cn('text-center', isCompact ? 'px-2 py-8 text-sm' : 'px-6 py-12')}>
        {!isCompact && <Hawk shade="blue" className="mx-auto mb-3.5 w-18.5 opacity-55" />}
        <p className="text-ink font-semibold">{query ? 'Không tìm thấy' : 'Chưa có cuộc trò chuyện nào'}</p>
        <p className={isCompact ? undefined : 'text-[0.9375rem]'}>
          {query ? 'Thử từ khoá khác.' : 'Câu hỏi của bạn sẽ được lưu trên máy này.'}
        </p>
      </div>
    );
  }

  return groupByAge(found, today).map(({ label, items }) => (
    <section key={label}>
      <h3 className="mx-2 mt-3 mb-1 text-[0.8125rem] font-semibold text-[#6b789f]">{label}</h3>
      <ul>
        {items.map((item) => (
          <li
            key={item.id}
            className={cn(
              'group hover:bg-ice flex items-center gap-1 rounded-[13px] pr-1',
              item.id === chat.currentId && 'bg-ice',
            )}
          >
            <button
              type="button"
              onClick={() => {
                chat.open(item.id);
                onOpen?.();
              }}
              className="min-w-0 flex-1 cursor-pointer px-2.5 py-2.25 text-left leading-snug"
            >
              <span className="text-ink block truncate text-[0.9375rem] font-medium">{item.title}</span>
              {!isCompact && <span className="block truncate text-[0.8125rem]">{getPreview(item)}</span>}
            </button>
            <IconButton
              icon={Trash2}
              iconSize={16}
              label={`Xoá ${item.title}`}
              className={cn(
                'hover:text-danger hover:bg-[#fdf1f0]',
                isCompact && 'size-8 opacity-0 group-hover:opacity-100 focus-visible:opacity-100',
              )}
              onClick={() => chat.remove(item.id)}
            />
          </li>
        ))}
      </ul>
    </section>
  ));
}

/** The short offer to bring back a deleted conversation. */
export function UndoRemoved({ chat, className }: { chat: Chat; className?: string }) {
  if (!chat.removed) return null;
  return (
    <p
      role="status"
      className={cn(
        'bg-night animate-pop flex items-center justify-between gap-3 rounded-[13px] px-4 py-2 text-sm text-[#dbe5ff]',
        className,
      )}
    >
      Đã xoá cuộc trò chuyện
      <button type="button" onClick={chat.restore} className="min-h-9 cursor-pointer font-semibold text-white">
        Hoàn tác
      </button>
    </p>
  );
}
