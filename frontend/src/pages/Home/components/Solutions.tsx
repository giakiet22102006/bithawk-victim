import { ChartPie, Check, CreditCard, MessageSquareText, WalletCards } from 'lucide-react';
import { useRef, useState, type KeyboardEvent } from 'react';
import Section from '@/components/ui/Section';
import { cn } from '@/lib/utils';
import { AdvisorPreview, AllocationPreview, DebtPreview, SpendingPreview } from './SolutionPreviews';

const SOLUTIONS = [
  {
    id: 'no',
    icon: CreditCard,
    title: 'Quản lý nợ',
    summary: 'Gom thẻ tín dụng, vay tiêu dùng và ví trả sau về một bảng.',
    points: [
      'Lãi thực của từng khoản, đã gồm phí',
      'Tỷ lệ trả nợ trên thu nhập',
      'Nhắc hạn và cảnh báo nhiều khoản trùng kỳ',
    ],
    Preview: DebtPreview,
  },
  {
    id: 'chi-tieu',
    icon: WalletCards,
    title: 'Chi tiêu và ví',
    summary: 'Ghi lại dòng tiền theo ví và nhóm chi.',
    points: [
      'Nhiều ví trên cùng một số dư tổng',
      'Thống kê theo nhóm chi trong tháng',
      'Thấy ngay số tiền còn lại để trả nợ',
    ],
    Preview: SpendingPreview,
  },
  {
    id: 'dau-tu',
    icon: ChartPie,
    title: 'Định hướng đầu tư',
    summary: 'Tỷ trọng tham khảo theo khẩu vị rủi ro của bạn.',
    points: ['Khảo sát khẩu vị rủi ro', 'Điều chỉnh theo tâm lý thị trường', 'Ước tính giá trị danh mục theo năm'],
    Preview: AllocationPreview,
  },
  {
    id: 'tro-ly',
    icon: MessageSquareText,
    title: 'Trợ lý AI',
    summary: 'Hỏi bằng tiếng Việt, nhận câu trả lời từ số liệu của bạn.',
    points: [
      'Trả lời dựa trên các khoản bạn đã nhập',
      'Giải thích thuật ngữ tài chính',
      'Chỉ lưu thay đổi khi bạn xác nhận',
    ],
    Preview: AdvisorPreview,
  },
];

export default function Solutions() {
  const [selected, setSelected] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const { id, points, Preview } = SOLUTIONS[selected];

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (selected + step + SOLUTIONS.length) % SOLUTIONS.length;
    setSelected(next);
    tabs.current[next]?.focus();
  };

  return (
    <Section
      id="giai-phap"
      title="Một bộ số liệu cho toàn bộ tài chính cá nhân"
      description="Nợ, chi tiêu và đầu tư ảnh hưởng lẫn nhau, nên BitHawk đặt chúng cạnh nhau thay vì tách thành từng ứng dụng."
    >
      <div className="border-line rounded-panel grid overflow-hidden border lg:grid-cols-[22rem_1fr]">
        <div
          role="tablist"
          aria-label="Giải pháp"
          aria-orientation="vertical"
          className="divide-line border-line divide-y border-b lg:border-r lg:border-b-0"
          onKeyDown={onKeyDown}
        >
          {SOLUTIONS.map((solution, index) => {
            const active = index === selected;
            return (
              <button
                key={solution.id}
                ref={(element) => {
                  tabs.current[index] = element;
                }}
                type="button"
                role="tab"
                id={`tab-${solution.id}`}
                aria-selected={active}
                aria-controls="solution-panel"
                tabIndex={active ? 0 : -1}
                onClick={() => setSelected(index)}
                className={cn(
                  'flex w-full cursor-pointer gap-4 p-5 text-left transition-colors duration-200 -outline-offset-2! sm:p-6',
                  active ? 'bg-accent-soft' : 'hover:bg-surface',
                )}
              >
                <solution.icon
                  size={22}
                  strokeWidth={1.75}
                  aria-hidden
                  className={cn('mt-0.5 shrink-0', active ? 'text-accent' : 'text-body')}
                />
                <span>
                  <span className="text-ink block font-semibold">{solution.title}</span>
                  <span className="mt-1 block text-sm">{solution.summary}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div
          id="solution-panel"
          role="tabpanel"
          aria-labelledby={`tab-${id}`}
          tabIndex={0}
          className="bg-surface flex flex-col gap-7 p-5 lg:min-h-130 -outline-offset-2! sm:p-8"
        >
          <div className="border-line bg-canvas rounded-panel flex-1 border p-5 sm:p-6">
            <Preview />
          </div>
          <ul className="grid gap-3 text-sm md:grid-cols-3 md:gap-6">
            {points.map((point) => (
              <li key={point} className="flex gap-2.5">
                <Check size={18} aria-hidden className="text-accent mt-0.5 shrink-0" />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
