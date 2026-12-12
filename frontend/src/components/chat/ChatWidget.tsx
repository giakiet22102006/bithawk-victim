import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import Hawk from '@/components/Hawk';
import IconButton from '@/components/ui/IconButton';
import { SITE_NAME } from '@/constants/site';
import { useUser } from '@/hooks/useAuth';
import { useChat } from '@/hooks/useChat';
import { getGivenName } from '@/utils/authRules';
import { getChatKeys } from '@/utils/chatStorage';
import ChatPanel from './ChatPanel';

const TEASER_DELAY_MS = 1500;

/** Once per page load, even when the visitor leaves the home page and comes back. */
let wasTeaserShown = false;

function Assistant({ storageKey, userName }: { storageKey: string; userName?: string }) {
  const chat = useChat(storageKey);
  const [isOpen, setIsOpen] = useState(false);
  const [isTeaserOpen, setIsTeaserOpen] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (wasTeaserShown) return;
    const timer = setTimeout(() => {
      wasTeaserShown = true;
      setIsTeaserOpen(true);
      setHasUnread(true);
    }, TEASER_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  /* Closing hands focus back to the button that opened the panel. */
  useEffect(() => {
    if (!isOpen && wasOpen.current) launcher.current?.focus({ preventScroll: true });
    wasOpen.current = isOpen;
  }, [isOpen]);

  const open = () => {
    wasTeaserShown = true;
    setIsOpen(true);
    setIsTeaserOpen(false);
    setHasUnread(false);
  };

  if (isOpen) return <ChatPanel chat={chat} userName={userName} onClose={() => setIsOpen(false)} />;

  return (
    <>
      {isTeaserOpen && (
        <div
          data-tone="paper"
          className="animate-pop fixed right-4 bottom-21.5 z-30 w-64 rounded-[18px_18px_4px_18px] shadow-[0_24px_50px_-18px_rgb(5_10_35/0.55)] sm:right-6 sm:bottom-26 sm:w-68"
        >
          <button
            type="button"
            className="block w-full cursor-pointer rounded-[inherit] py-3.75 pr-10 pl-4.5 text-left text-[0.9375rem]"
            onClick={() => {
              open();
              chat.askTopic('rate');
            }}
          >
            Khoản vay ghi lãi <b className="text-ink font-semibold">14%</b> mà thực trả tới{' '}
            <b className="text-ink font-semibold">27%</b>? Hỏi mình vì sao.
          </button>
          <IconButton
            icon={X}
            iconSize={16}
            label="Đóng lời nhắc"
            className="absolute top-1.5 right-1.5 size-8"
            onClick={() => setIsTeaserOpen(false)}
          />
        </div>
      )}
      <button
        ref={launcher}
        type="button"
        aria-label={`Mở trợ lý ${SITE_NAME}`}
        onClick={open}
        className="focus-visible:outline-cost fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 grid size-14.5 cursor-pointer place-items-center rounded-full bg-linear-160 from-[#4a74e8] to-[#2245b2] shadow-[0_0_0_3px_#fff,0_14px_34px_-8px_rgb(5_10_35/0.6)] transition-transform duration-200 hover:-translate-y-0.75 focus-visible:outline-offset-4 sm:right-6 sm:bottom-6 sm:size-16"
      >
        <Hawk shade="light" className="w-10 sm:w-11" />
        {hasUnread && (
          <span className="bg-cost absolute -top-1 -right-1 grid h-5.5 min-w-5.5 place-items-center rounded-full text-xs font-semibold text-[#3d2500] shadow-[0_0_0_2px_#fff]">
            1
          </span>
        )}
      </button>
    </>
  );
}

/** The assistant in the bottom right corner. Each account on this browser keeps its own history. */
export default function ChatWidget() {
  const user = useUser();
  /* Wait to know whose history to show. */
  if (user === undefined) return null;
  return (
    <Assistant
      key={user?.id ?? 'guest'}
      storageKey={getChatKeys(user?.id ?? 'guest').widget}
      userName={user ? getGivenName(user.name) : undefined}
    />
  );
}
