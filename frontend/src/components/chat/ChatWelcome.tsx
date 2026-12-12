import { Calculator, ChevronRight, Gauge, Percent, Scale, ShieldCheck } from 'lucide-react';
import { TOPICS } from '@/constants/chatTopics';
import type { TopicId } from '@/types/chat';

const SUGGESTIONS = [
  { id: 'rate', icon: Percent },
  { id: 'order', icon: Scale },
  { id: 'safe', icon: Gauge },
  { id: 'lock', icon: ShieldCheck },
] as const;

export default function ChatWelcome({ onPick }: { onPick: (topic: TopicId) => void }) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4.5 pt-4 pb-2 text-[0.9375rem]">
      <div className="mx-auto max-w-160">
        <button
          type="button"
          onClick={() => onPick('calc')}
          className="mb-1.5 flex w-full cursor-pointer items-center gap-3.25 rounded-2xl bg-[#fff4df] px-4 py-2.75 text-left leading-snug text-[#6b4000] transition-colors duration-200 hover:bg-[#ffeccd]"
        >
          <Calculator size={22} aria-hidden className="shrink-0" />
          <span className="flex-1 text-sm">
            <b className="block text-[0.9375rem] font-semibold text-[#3d2500]">Tính lãi thật khoản vay của bạn</b>
            Điền 4 con số, có kết quả ngay
          </span>
          <ChevronRight size={18} aria-hidden className="shrink-0" />
        </button>
        <ul className="divide-line divide-y">
          {SUGGESTIONS.map(({ id, icon: Icon }) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => onPick(id)}
                className="group text-ink flex min-h-13 w-full cursor-pointer items-center gap-3.25 px-1 py-1.75 text-left leading-snug font-medium"
              >
                <Icon size={20} strokeWidth={1.75} aria-hidden className="text-cobalt shrink-0" />
                <span className="flex-1">{TOPICS[id].question}</span>
                <ChevronRight
                  size={18}
                  aria-hidden
                  className="text-field group-hover:text-cobalt shrink-0 transition group-hover:translate-x-0.75"
                />
              </button>
            </li>
          ))}
        </ul>
        <p className="bg-ice mt-2.5 flex gap-2.5 rounded-[14px] px-3.5 py-2.5 text-[0.8438rem] leading-normal">
          <ShieldCheck size={18} aria-hidden className="text-cobalt mt-px shrink-0" />
          Đừng gửi mật khẩu, mã OTP hay số thẻ vào đây. Trợ lý không cần đến chúng.
        </p>
      </div>
    </div>
  );
}
