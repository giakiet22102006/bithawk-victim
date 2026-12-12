import { CreditCard, Route } from 'lucide-react';
import SuccessFlag from '@/components/auth/SuccessFlag';
import ButtonLink from '@/components/ui/ButtonLink';
import IconChip from '@/components/ui/IconChip';
import { PATHS } from '@/constants/site';
import { getGivenName } from '@/utils/authRules';

const NEXT_STEPS = [
  { icon: CreditCard, title: 'Thêm khoản nợ đầu tiên', note: 'Để biết lãi thật bạn đang trả' },
  { icon: Route, title: 'Chọn kế hoạch trả nợ', note: 'Để thấy ngày bạn hết nợ' },
];

export default function Welcome({ name }: { name: string }) {
  return (
    <div role="status">
      <SuccessFlag />
      <h1 className="type-display text-[clamp(1.5rem,7.7vw,2.2rem)] leading-tight">
        <span className="block">Chào {getGivenName(name)}!</span>
        <span className="block">Tài khoản đã sẵn sàng</span>
      </h1>
      <p className="mt-2.5 text-[1.0625rem]">Đây là việc nên làm đầu tiên:</p>
      <ol className="border-line divide-line mt-7 divide-y border-y">
        {NEXT_STEPS.map(({ icon, title, note }) => (
          <li key={title} className="flex items-center gap-3.5 py-3.5">
            <IconChip icon={icon} />
            <p>
              <span className="text-ink block font-semibold">{title}</span>
              {note}
            </p>
          </li>
        ))}
      </ol>
      <ButtonLink to={PATHS.dashboard} className="mt-7 min-h-14 w-full">
        Bắt đầu
      </ButtonLink>
    </div>
  );
}
