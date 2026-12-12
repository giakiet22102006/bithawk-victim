import { X } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import Hawk from '@/components/Hawk';
import Ridges from '@/components/Ridges';
import ButtonLink from '@/components/ui/ButtonLink';
import RangeField from '@/components/ui/RangeField';
import { SAMPLE_INTEREST, SAMPLE_PLAN } from '@/constants/sampleFinance';
import { NIGHT_FOOTHILLS } from '@/constants/scenery';
import { PATHS } from '@/constants/site';
import { formatMillions, formatPercent, formatVnd } from '@/utils/format';

const SAMPLE_BALANCE = SAMPLE_PLAN.balances[0];
const AVERAGE_RATE = Math.round(((SAMPLE_INTEREST * 12) / SAMPLE_BALANCE) * 100);
const SECONDS_PER_DAY = 86_400;

/** Interest since the page was opened, ticking up. */
function InterestSoFar({ perDay }: { perDay: number }) {
  const [seconds, setSeconds] = useState(() => performance.now() / 1000);
  useEffect(() => {
    const timer = setInterval(() => setSeconds(performance.now() / 1000), 250);
    return () => clearInterval(timer);
  }, []);
  return formatVnd((perDay / SECONDS_PER_DAY) * seconds);
}

/**
 * Mid-page nudge: what each day of waiting costs in interest. Opens on mount.
 * The form is a demo: nothing is stored or sent.
 */
export default function WaitingCostDialog({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [debt, setDebt] = useState(SAMPLE_BALANCE);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const perDay = (debt * AVERAGE_RATE) / 100 / 365;

  useEffect(() => dialog.current?.showModal(), []);
  const close = () => dialog.current?.close();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setIsSubmitted(true);
  };

  return (
    <dialog
      ref={dialog}
      data-tone="paper"
      aria-labelledby="waiting-cost-title"
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && close()}
      className="animate-pop m-auto max-h-[calc(100dvh-2rem)] w-[min(58rem,100%-2rem)] overflow-auto rounded-[1.6rem] shadow-[0_50px_120px_-20px_rgb(5_10_30/0.7)] backdrop:bg-[rgb(8_15_42/0.62)] backdrop:backdrop-blur-[5px]"
    >
      <div className="relative grid md:grid-cols-[25rem_1fr]">
        <div
          data-tone="night"
          className="relative isolate overflow-hidden bg-[linear-gradient(#0c1a48,#1d3d92_52%,#6e95e8_74%,#ffe0b5)] px-6 pt-6.5 pb-22 [--color-body:#d3dffb] md:min-h-[32.5rem] md:px-9 md:pt-10"
        >
          <Hawk shade="light" className="mb-3 w-15 -rotate-14 md:mb-6.5 md:w-26" />
          <p>
            Với khoản nợ <strong className="text-ink font-semibold">{formatMillions(debt)}</strong>, mỗi ngày chờ bạn
            mất khoảng
          </p>
          <p className="text-cost type-display text-[2.3rem] leading-tight whitespace-nowrap tabular-nums md:text-5xl">
            {formatVnd(Math.round(perDay / 100) * 100)}
          </p>
          <p>
            tiền lãi. Từ lúc bạn mở trang này đã là{' '}
            <strong className="text-ink font-semibold tabular-nums">
              <InterestSoFar perDay={perDay} />
            </strong>
            .
          </p>
          <Ridges {...NIGHT_FOOTHILLS} className="-z-10 h-21 md:h-56" />
        </div>

        <button
          type="button"
          aria-label="Đóng"
          onClick={close}
          className="rounded-control md:text-ink md:hover:bg-ice absolute top-2.5 right-2.5 grid size-11 cursor-pointer place-items-center text-white transition-colors hover:bg-white/15 md:top-4 md:right-4"
        >
          <X size={22} strokeWidth={1.75} aria-hidden />
        </button>

        {isSubmitted ? (
          <div role="status" className="flex flex-col items-start justify-center px-5.5 py-10 md:px-10">
            <h2 id="waiting-cost-title" className="type-display text-3xl leading-tight">
              Cảm ơn bạn đã quan tâm!
            </h2>
            <p className="mt-3">Bạn có thể tạo tài khoản để lập kế hoạch trả nợ đầu tiên ngay bây giờ.</p>
            <ButtonLink to={PATHS.register} onClick={close} className="mt-7">
              Tạo tài khoản
            </ButtonLink>
          </div>
        ) : (
          <form onSubmit={submit} className="px-5.5 py-6.5 md:px-10 md:pt-10.5 md:pb-9">
            <h2 id="waiting-cost-title" className="type-display text-[1.75rem] leading-tight md:text-3xl">
              <span className="block">Lãi không chờ bạn.</span>
              <span className="block">Bắt đầu từ hôm nay.</span>
            </h2>
            <p className="mt-2.5 mb-5">Để lại email, nhận kế hoạch trả nợ riêng cho bạn.</p>
            <RangeField
              label="Bạn đang nợ khoảng"
              min={5_000_000}
              max={500_000_000}
              step={1_000_000}
              value={debt}
              format={formatMillions}
              onChange={setDebt}
            />
            <label className="text-ink mt-2 block text-[0.9375rem] font-medium">
              Email
              <input
                type="email"
                name="email"
                required
                autoComplete="email"
                placeholder="ban@email.com"
                className="placeholder:text-body mt-1.5 block min-h-12.5 w-full rounded-[11px] border border-[#8ea3d6] bg-white px-3.5 text-base font-normal"
              />
            </label>
            <button
              type="submit"
              className="rounded-control bg-action text-on-action hover:bg-action-hover mt-5.5 min-h-13 w-full cursor-pointer font-semibold transition-colors duration-200"
            >
              Nhận kế hoạch miễn phí
            </button>
            <button
              type="button"
              onClick={close}
              className="hover:text-ink mt-1.5 min-h-11 w-full cursor-pointer font-medium"
            >
              Để sau
            </button>
            <p className="mt-2 text-center text-[0.8125rem]">
              Ước tính với lãi {formatPercent(AVERAGE_RATE)} mỗi năm, bằng mức trung bình của ví dụ trên trang.
            </p>
          </form>
        )}
      </div>
    </dialog>
  );
}
