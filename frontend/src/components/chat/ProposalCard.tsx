import { CircleCheck, Lightbulb } from 'lucide-react';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
import { useSubmit } from '@/hooks/useSubmit';
import type { BotMessage } from '@/types/chat';
import { formatAmount, formatPercent } from '@/utils/format';

const WARNING_SHARE = 0.35;
const BUTTON = 'min-h-10 rounded-[11px] px-3.75 text-[0.9063rem] shadow-none';

export interface ProposalState {
  decision: BotMessage['decision'];
  accept: (extraPayment: number) => Promise<void>;
  decline: () => void;
}

interface ProposalCardProps extends ProposalState {
  from: number;
  to: number;
  monthlyTotal: number;
  incomeShare?: number;
}

/** A change the assistant suggests. Nothing is touched until the user says yes. */
export default function ProposalCard(props: ProposalCardProps) {
  const { from, to, monthlyTotal, incomeShare, decision, accept, decline } = props;
  const { isSending, failure, submit } = useSubmit();

  if (decision === 'yes') {
    return (
      <p
        role="status"
        className="animate-enter-pop text-success mt-3 flex gap-2.5 rounded-2xl bg-[#dff3e8] px-4 py-3.25 text-[0.9063rem]"
      >
        <CircleCheck size={18} aria-hidden className="mt-0.5 shrink-0" />
        <span>
          Đã đổi số trả thêm thành <strong className="font-semibold">{formatAmount(to)}</strong> mỗi tháng. Tổng quan và
          Kế hoạch trả nợ đã tính theo số mới.
        </span>
      </p>
    );
  }
  if (decision === 'no') return <p className="mt-2.25">Được, mình giữ nguyên kế hoạch hiện tại.</p>;

  return (
    <div className="animate-enter-rise mt-3 rounded-2xl bg-[#fff4df] px-4.25 py-3.75 text-[#6b4000]">
      <p className="flex items-center gap-2 font-semibold text-[#3d2500]">
        <Lightbulb size={18} aria-hidden className="shrink-0" />
        Đề xuất, chờ bạn xác nhận
      </p>
      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
        <span>Trả thêm mỗi tháng</span>
        <s className="opacity-75">{formatAmount(from)}</s>
        <span aria-label="thành">→</span>
        <strong className="type-display text-[1.35rem] text-[#3d2500]">{formatAmount(to)}</strong>
      </p>
      <p className="mt-1.5 text-[0.9063rem]">
        Tổng trả mỗi tháng thành {formatAmount(monthlyTotal)}
        {incomeShare !== undefined && (
          <>
            , bằng {formatPercent(incomeShare * 100)} thu nhập
            {incomeShare >= WARNING_SHARE && (
              <strong className="text-danger font-semibold">
                , vượt mức cảnh báo {formatPercent(WARNING_SHARE * 100)}
              </strong>
            )}
          </>
        )}
        .
      </p>
      {failure && (
        <div className="mt-3">
          <Alert title={failure} />
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          className={BUTTON}
          busyLabel={isSending ? 'Đang đổi' : undefined}
          onClick={() => submit(() => accept(to))}
        >
          Xác nhận đổi
        </Button>
        <Button variant="secondary" className={`${BUTTON} border-[#e3cfa4] bg-white text-[#3d2500]`} onClick={decline}>
          Giữ như cũ
        </Button>
      </div>
    </div>
  );
}
