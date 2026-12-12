import { History, ShieldCheck, ShieldOff, SquarePen, WifiOff } from 'lucide-react';
import { useRef, useState } from 'react';
import { advisorRequest } from '@/api-requests/chat.requests';
import ChatComposer from '@/components/chat/ChatComposer';
import ChatHistory from '@/components/chat/ChatHistory';
import ChatMessages from '@/components/chat/ChatMessages';
import ConversationList, { UndoRemoved } from '@/components/chat/ConversationList';
import { useDebtActions } from '@/components/debts/useDebtActions';
import LogoTile from '@/components/LogoTile';
import IconButton from '@/components/ui/IconButton';
import { useUser } from '@/hooks/useAuth';
import { useChat } from '@/hooks/useChat';
import { useDebts } from '@/hooks/useDebts';
import { useOnline } from '@/hooks/useOnline';
import { useToday } from '@/hooks/useToday';
import type { AuthUser } from '@/types/auth';
import type { UserDebt } from '@/types/debt';
import { getGivenName } from '@/utils/authRules';
import { getChatKeys } from '@/utils/chatStorage';
import SeenNumbers from './components/SeenNumbers';
import Welcome from './components/Welcome';

function Advisor({ user, debts }: { user: AuthUser; debts: UserDebt[] }) {
  const today = useToday();
  const isOnline = useOnline();
  const { updateSettings } = useDebtActions();
  const { extraPayment, monthlyIncome } = user;
  const [shieldEnabled, setShieldEnabled] = useState(false);
  const chat = useChat(getChatKeys(user.id).assistant, {
    reply: (request) => advisorRequest(request, { debts, extraPayment, monthlyIncome, today }, { shieldEnabled }),
    onAccept: (amount) => updateSettings({ extraPayment: amount }),
    thinkingLabel: shieldEnabled ? 'BitHawk Shield đang kiểm tra & xử lý' : 'Trợ lý AI đang xử lý (không có Shield)',
  });
  const input = useRef<HTMLTextAreaElement>(null);
  const [draft, setDraft] = useState('');
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const startAgain = () => {
    chat.start();
    setDraft('');
    setIsHistoryOpen(false);
  };
  const send = () => {
    if (chat.isWriting || !isOnline || !draft.trim()) return;
    chat.ask(draft);
    setDraft('');
  };

  return (
    <div
      data-tone="paper"
      className="shadow-card animate-enter-rise grid h-[max(28.75rem,100dvh-10rem)] grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] overflow-hidden rounded-[22px] lg:h-[clamp(32.5rem,100dvh-8rem,55rem)] lg:grid-cols-[14.75rem_minmax(0,1fr)]"
    >
      <aside
        aria-label="Lịch sử trò chuyện"
        className="flex min-h-0 flex-col border-r border-[#e6edfb] bg-[#f8faff] px-2.5 py-3.5 max-lg:hidden"
      >
        <button
          type="button"
          onClick={startAgain}
          className="bg-cobalt hover:bg-action-hover mx-1 flex min-h-11 cursor-pointer items-center justify-center gap-2.25 rounded-xl font-semibold text-white"
        >
          <SquarePen size={18} strokeWidth={1.75} aria-hidden />
          Cuộc trò chuyện mới
        </button>
        <div className="mt-2 flex-1 overflow-y-auto">
          <ConversationList chat={chat} isCompact />
        </div>
        <UndoRemoved chat={chat} />
      </aside>

      <section aria-label="Trò chuyện" className="relative flex min-h-0 min-w-0 flex-col">
        <header className="flex shrink-0 items-center gap-1 border-b border-[#eef2fd] py-2.75 pr-2 pl-3.5 sm:gap-2.75 sm:pr-3 sm:pl-4.5">
          <LogoTile className="text-[1.1875rem] max-sm:hidden" />
          <div className="min-w-0 flex-1 leading-snug">
            <h1 className="type-display text-lg leading-snug whitespace-nowrap">Trợ lý AI</h1>
            <p className="truncate text-[0.8125rem]">
              {shieldEnabled ? (
                <span className="font-medium text-[#115e38]">
                  <span className="max-sm:hidden">BitHawk </span>Shield đang bật
                </span>
              ) : (
                <span className="font-medium text-[#8c1d17]">
                  <span className="max-sm:hidden">
                    Chưa bật Shield<span className="lg:max-xl:hidden"> (chế độ nạn nhân)</span>
                  </span>
                  <span className="sm:hidden">Shield tắt</span>
                </span>
              )}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={shieldEnabled}
            aria-label="BitHawk Shield"
            onClick={() => setShieldEnabled((prev) => !prev)}
            className={`flex min-h-9.5 cursor-pointer items-center gap-1.75 rounded-xl border px-2.5 py-1.5 sm:px-3 text-[0.8125rem] font-semibold transition-colors duration-200 ${
              shieldEnabled
                ? 'border-[#b9dec8] bg-[#edf9f2] text-[#115e38] hover:bg-[#dff4e8]'
                : 'border-[#efc3c0] bg-[#fdf1f0] text-[#8c1d17] hover:bg-[#fae2e0]'
            }`}
          >
            {shieldEnabled ? (
              <ShieldCheck size={16} strokeWidth={2} aria-hidden />
            ) : (
              <ShieldOff size={16} strokeWidth={2} aria-hidden />
            )}
            {/* On a phone the icon, its colour and the line under the title say it. */}
            <span className="whitespace-nowrap max-sm:hidden">Shield: {shieldEnabled ? 'BẬT' : 'TẮT'}</span>
          </button>
          <SeenNumbers
            debts={debts}
            extraPayment={extraPayment}
            monthlyIncome={monthlyIncome}
            today={today}
            onAsk={chat.askTopic}
          />
          <IconButton icon={History} label="Lịch sử" className="lg:hidden" onClick={() => setIsHistoryOpen(true)} />
          <IconButton icon={SquarePen} label="Cuộc trò chuyện mới" className="lg:hidden" onClick={startAgain} />
        </header>
        {!isOnline && (
          <p role="status" className="flex items-center gap-2.25 bg-[#ffeccd] px-4.5 py-2.25 text-sm text-[#6b4000]">
            <WifiOff size={16} aria-hidden className="shrink-0" />
            Mất kết nối. Bạn gửi lại khi có mạng nhé.
          </p>
        )}
        {chat.messages.length === 0 ? (
          <Welcome chat={chat} name={getGivenName(user.name)} debts={debts} />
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
          placeholder="Ví dụ: trả thêm 4 triệu thì sao?"
        />
        {isHistoryOpen && (
          <ChatHistory chat={chat} onBack={() => setIsHistoryOpen(false)} onNew={startAgain} className="lg:hidden" />
        )}
      </section>
    </div>
  );
}

export default function Assistant() {
  const user = useUser();
  const debts = useDebts();
  if (!user || !debts) return null;
  return <Advisor user={user} debts={debts} />;
}
