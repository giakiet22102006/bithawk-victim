import { CreditCard, LayoutDashboard } from 'lucide-react';
import { PATHS } from '@/constants/site';

/** Screens that exist. Add one here when its page is built. */
export const NAV_ITEMS = [
  { icon: LayoutDashboard, label: 'Tổng quan', href: PATHS.dashboard },
  { icon: CreditCard, label: 'Khoản nợ', href: PATHS.debts },
];
