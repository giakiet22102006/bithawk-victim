import { Bike, CreditCard, Landmark, ShoppingBag, Smartphone, Users } from 'lucide-react';
import Container from '@/components/ui/Container';

const KINDS = [
  { icon: CreditCard, label: 'Thẻ tín dụng' },
  { icon: Landmark, label: 'Vay tiêu dùng' },
  { icon: Smartphone, label: 'Ví trả sau' },
  { icon: ShoppingBag, label: 'Mua trả góp' },
  { icon: Bike, label: 'Vay mua xe' },
  { icon: Users, label: 'Vay người thân' },
];

export default function DebtKinds() {
  return (
    <div data-tone="night">
      <Container>
        <div className="border-line flex flex-wrap items-center gap-x-8 gap-y-4 border-b pt-2 pb-8.5 xl:justify-between">
          <p className="text-ink font-semibold">Dùng được cho</p>
          <ul className="contents">
            {KINDS.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2.5">
                <Icon size={19} strokeWidth={1.75} aria-hidden />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </div>
  );
}
