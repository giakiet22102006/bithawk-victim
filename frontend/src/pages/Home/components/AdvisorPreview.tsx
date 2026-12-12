import { ArrowUp } from 'lucide-react';
import type { ReactNode } from 'react';
import InView from '@/components/ui/InView';
import { SAMPLE_COSTLIEST_DEBT, SAMPLE_EXTRA, SAMPLE_PLAN, SAMPLE_SAVED_INTEREST } from '@/constants/sampleFinance';
import { cn } from '@/lib/utils';
import { calcMonthlyInterest } from '@/utils/finance';
import { formatMillions, formatMonths } from '@/utils/format';

interface MessageProps {
  className?: string;
  children: ReactNode;
}

function Question({ className, children }: MessageProps) {
  return (
    <p
      className={cn(
        'rise bg-cobalt ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-[5px] px-4 py-3 text-[0.9375rem] text-white',
        className,
      )}
    >
      {children}
    </p>
  );
}

function Answer({ className, children }: MessageProps) {
  return (
    <p
      className={cn(
        'rise bg-night-raised w-fit max-w-[92%] rounded-2xl rounded-bl-[5px] px-4 py-3 text-[0.9375rem] leading-relaxed text-[#d3dffb]',
        className,
      )}
    >
      {children}
    </p>
  );
}

export default function AdvisorPreview() {
  return (
    <>
      <InView threshold={0.3} className="mt-4 mb-4.5 space-y-2.5">
        <Question>Khoản nào tốn lãi nhất?</Question>
        <Answer className="delay-300">
          <strong className="text-ink font-semibold">{SAMPLE_COSTLIEST_DEBT.name}</strong>, khoảng{' '}
          {formatMillions(calcMonthlyInterest(SAMPLE_COSTLIEST_DEBT))} mỗi tháng.
        </Answer>
        <Question className="delay-700">Trả thêm {formatMillions(SAMPLE_EXTRA)} thì sao?</Question>
        <Answer className="delay-1000">
          Bạn sẽ hết nợ sau <strong className="text-ink font-semibold">{formatMonths(SAMPLE_PLAN.months)}</strong>, bớt
          khoảng <strong className="text-ink font-semibold">{formatMillions(SAMPLE_SAVED_INTEREST)}</strong> tiền lãi.
          Tôi lưu kế hoạch này nhé?
        </Answer>
      </InView>
      <p
        aria-hidden
        className="border-line rounded-control mt-auto flex items-center justify-between border py-2 pr-2 pl-4 text-[0.9063rem]"
      >
        Hỏi về tiền của bạn
        <span className="text-night grid size-8.5 place-items-center rounded-lg bg-white">
          <ArrowUp size={18} strokeWidth={1.75} />
        </span>
      </p>
    </>
  );
}
