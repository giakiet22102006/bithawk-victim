import { History, Maximize2, Minimize2, SquarePen, X } from 'lucide-react';
import Hawk from '@/components/Hawk';
import LogoTile from '@/components/LogoTile';
import IconButton from '@/components/ui/IconButton';
import { SITE_NAME } from '@/constants/site';
import { cn } from '@/lib/utils';

const STATUS = { ready: 'Trả lời ngay', writing: 'Đang trả lời', offline: 'Ngoại tuyến' };

const ON_SKY = 'text-[#dfe7ff] hover:bg-white/14 hover:text-white';

interface ChatHeaderProps {
  /** A new conversation gets the tall sky with a greeting. */
  isFresh: boolean;
  userName?: string;
  status: keyof typeof STATUS;
  isWide: boolean;
  onToggleWide: () => void;
  onHistory: () => void;
  onNew: () => void;
  onClose: () => void;
}

export default function ChatHeader({ isFresh, userName, status, isWide, ...actions }: ChatHeaderProps) {
  return (
    <div
      data-tone="night"
      className="relative isolate shrink-0 overflow-hidden bg-linear-to-b from-[#0a1230] via-[#173074] to-[#3a62c4] max-sm:pt-[env(safe-area-inset-top)]"
    >
      <svg
        viewBox="0 0 400 60"
        preserveAspectRatio="none"
        aria-hidden
        className={cn(
          'absolute -bottom-px left-0 -z-10 w-full transition-[height] duration-300',
          isFresh ? 'h-11.5' : 'h-6.5 opacity-55',
        )}
      >
        <path
          fill="#6f94e6"
          opacity=".55"
          d="M0 40 44 22 78 34 132 6 170 30 214 18 262 40 318 10 356 30 400 20V60H0Z"
        />
        <path fill="#fff" d="M0 60V50L58 36 104 50 166 34 222 54 288 38 342 52 400 40V60Z" />
      </svg>

      <header className="flex min-h-16.5 items-center gap-2.75 py-3 pr-2.5 pl-4">
        <LogoTile className="text-[1.1875rem]" />
        <p className="min-w-0 flex-1 leading-tight">
          <b className="text-ink block font-semibold">Trợ lý {SITE_NAME}</b>
          <span className="flex items-center gap-1.5 text-[0.8125rem]">
            <i
              aria-hidden
              className={cn('size-1.75 rounded-full', status === 'offline' ? 'bg-cost' : 'bg-[#5fdca0]')}
            />
            {STATUS[status]}
          </span>
        </p>
        <IconButton icon={History} label="Lịch sử" className={ON_SKY} onClick={actions.onHistory} />
        <IconButton icon={SquarePen} label="Cuộc trò chuyện mới" className={ON_SKY} onClick={actions.onNew} />
        <IconButton
          icon={isWide ? Minimize2 : Maximize2}
          iconSize={18}
          label={isWide ? 'Thu nhỏ' : 'Phóng to'}
          className={cn(ON_SKY, 'max-sm:hidden')}
          onClick={actions.onToggleWide}
        />
        <IconButton icon={X} label="Đóng trợ lý" className={ON_SKY} onClick={actions.onClose} />
      </header>

      {isFresh && (
        <div className="relative px-6 pb-12">
          <Hawk
            shade="light"
            className="animate-soar absolute top-0.5 right-5 w-23 -rotate-14 drop-shadow-[0_14px_16px_rgb(5_10_35/0.4)]"
          />
          <h2 className="type-display text-ink text-[1.85rem] leading-tight">Chào {userName ?? 'bạn'}</h2>
          <p className="mt-1.5 max-w-68 text-[0.9375rem] text-[#d3dffb]">
            Mình giúp bạn hiểu lãi thật và chọn cách trả nợ.
          </p>
        </div>
      )}
    </div>
  );
}
