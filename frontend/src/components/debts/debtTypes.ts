import { CreditCard, Landmark, Smartphone, Users, type LucideIcon } from 'lucide-react';
import type { DebtType } from '@/types/debt';

export const DEBT_TYPES: { id: DebtType; icon: LucideIcon; label: string }[] = [
  { id: 'CREDIT_CARD', icon: CreditCard, label: 'Thẻ tín dụng' },
  { id: 'LOAN', icon: Landmark, label: 'Vay trả góp' },
  { id: 'PAY_LATER', icon: Smartphone, label: 'Ví trả sau' },
  { id: 'OTHER', icon: Users, label: 'Vay khác' },
];

export const getDebtType = (type: DebtType) => DEBT_TYPES.find(({ id }) => id === type) ?? DEBT_TYPES[3];
