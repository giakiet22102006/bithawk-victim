import { Check, Copy, RotateCcw, ThumbsDown, ThumbsUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import IconButton from '@/components/ui/IconButton';
import { cn } from '@/lib/utils';
import type { BotMessage } from '@/types/chat';

const BUTTON = 'size-8.5 rounded-[9px]';
const PRESSED = 'bg-sky text-cobalt hover:bg-sky hover:text-cobalt';

interface MessageActionsProps {
  time: string;
  text: string;
  vote: BotMessage['vote'];
  onVote: (vote: BotMessage['vote']) => void;
  onRetry: () => void;
}

export default function MessageActions({ time, text, vote, onVote, onRetry }: MessageActionsProps) {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) return;
    const timer = setTimeout(() => setIsCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [isCopied]);

  /* The clipboard is only there on https and localhost. */
  const copy = () => navigator.clipboard?.writeText(text).then(() => setIsCopied(true));

  const votes = [
    { id: 'up', icon: ThumbsUp, label: 'Hữu ích' },
    { id: 'down', icon: ThumbsDown, label: 'Chưa ổn' },
  ] as const;

  return (
    <div className="mt-1 -ml-2 flex items-center gap-0.5 text-[#6b789f]">
      <IconButton
        icon={isCopied ? Check : Copy}
        iconSize={16}
        label={isCopied ? 'Đã sao chép' : 'Sao chép'}
        className={BUTTON}
        onClick={copy}
      />
      {votes.map(({ id, icon, label }) => (
        <IconButton
          key={id}
          icon={icon}
          iconSize={16}
          label={label}
          aria-pressed={vote === id}
          className={cn(BUTTON, vote === id && PRESSED)}
          onClick={() => onVote(vote === id ? undefined : id)}
        />
      ))}
      <IconButton icon={RotateCcw} iconSize={16} label="Trả lời lại" className={BUTTON} onClick={onRetry} />
      <time dateTime={time} className="ml-auto text-xs">
        {new Date(time).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
      </time>
    </div>
  );
}
