import LogoTile from '@/components/LogoTile';
import Ridges from '@/components/Ridges';
import { PHONE_WALLPAPER } from '@/constants/scenery';
import { formatMillions } from '@/utils/format';
import { NEXT_DUE } from './nextDue';

/** A lock screen three days before the sample debt is due, cropped by its tile. */
export default function ReminderPhone() {
  return (
    <div className="bg-night mx-auto mt-7.5 -mb-46 w-full max-w-71.5 rounded-[44px] p-2.5 shadow-[0_30px_60px_-20px_rgb(11_20_51/0.6)]">
      <div className="relative h-100 overflow-hidden rounded-[35px] bg-linear-to-b from-[#1a3a94] via-[#6c93e8] to-[#ffe0b5] pt-11.5 text-center text-white">
        <span aria-hidden className="bg-night absolute top-3 left-1/2 h-6 w-21 -translate-x-1/2 rounded-full" />
        <Ridges {...PHONE_WALLPAPER} className="h-50" />
        <p className="relative">Thứ Tư, 2 tháng 12</p>
        <p className="type-display relative text-[3.7rem] leading-tight">08:00</p>
        <div
          data-tone="paper"
          className="relative mx-2.5 mt-4 flex items-center gap-2.5 rounded-[18px] p-3 text-left text-[0.8125rem] leading-normal shadow-[0_12px_26px_-10px_rgb(11_20_51/0.5)]"
        >
          <LogoTile className="text-[1.0625rem]" />
          <p>
            <span className="text-ink block font-semibold">
              {NEXT_DUE.name} đến hạn ngày {NEXT_DUE.dueDay}
            </span>
            Trả ít nhất {formatMillions(NEXT_DUE.minPayment)}. Số dư ví hiện đủ để trả.
          </p>
        </div>
      </div>
    </div>
  );
}
