import { CalendarClock, Flag, Flame, TrendingUp } from 'lucide-react';
import Hawk from '@/components/Hawk';
import AddDebtButton from '@/components/debts/AddDebtButton';
import type { Chat } from '@/hooks/useChat';
import type { UserDebt } from '@/types/debt';
import type { TopicId } from '@/types/chat';
import { getQuestion } from '@/utils/chat';
import { getCostliestDebt, isCleared } from '@/utils/debts';

interface WelcomeProps {
  chat: Chat;
  name: string;
  debts: UserDebt[];
}

/** What to ask first. The suggestions use the user's own debts when there are any. */
export default function Welcome({ chat, name, debts }: WelcomeProps) {
  const costliest = getCostliestDebt(debts.filter((debt) => !isCleared(debt)));
  const ideas: { topic: TopicId; icon: typeof Flag; question: string }[] = costliest
    ? [
        { topic: 'cost', icon: Flame, question: `Vì sao ${costliest.name} tốn lãi nhất?` },
        { topic: 'date', icon: Flag, question: getQuestion('date') },
        { topic: 'extra', icon: TrendingUp, question: getQuestion('extra') },
        { topic: 'due', icon: CalendarClock, question: getQuestion('due') },
      ]
    : [
        { topic: 'rate', icon: Flame, question: getQuestion('rate') },
        { topic: 'safe', icon: Flag, question: getQuestion('safe') },
      ];

  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3.5 py-4 sm:px-5.5">
      <div className="mx-auto max-w-160 text-center">
        <Hawk
          shade="blue"
          className="animate-bob mx-auto mb-2.5 w-17 drop-shadow-[0_14px_14px_rgb(17_35_90/0.28)] sm:w-22"
        />
        <h2 className="type-display text-2xl leading-tight sm:text-[1.9rem]">
          Chào {name}
          {costliest && ', mình xem số liệu rồi'}
        </h2>
        <p className="mt-1">
          {debts.length === 0
            ? 'Nhập khoản nợ đầu tiên để mình trả lời theo số của bạn.'
            : 'Hỏi gì về nợ của bạn cũng được. Mình chỉ đề xuất, bạn quyết định.'}
        </p>
        {debts.length === 0 && <AddDebtButton className="mt-4" />}
        <ul className="mt-4.5 grid gap-2.5 text-left sm:grid-cols-2">
          {ideas.map(({ topic, icon: Icon, question }, index) => (
            <li key={topic} className="animate-enter-rise" style={{ animationDelay: `${150 + index * 70}ms` }}>
              <button
                type="button"
                onClick={() => chat.ask(question, topic)}
                className="border-line text-ink hover:border-cobalt flex h-full w-full cursor-pointer items-start gap-3 rounded-2xl border px-3.75 py-3.5 text-left leading-snug font-medium transition-[translate,border-color] duration-200 hover:-translate-y-0.75"
              >
                <Icon size={20} strokeWidth={1.75} aria-hidden className="text-cobalt mt-px shrink-0" />
                {question}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
