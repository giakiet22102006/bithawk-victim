import {
  CreditCard,
  LayoutDashboard,
  MessageCircle,
  Route,
  Settings,
  Sprout,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import { PATHS } from '@/constants/site';

interface NavItem {
  icon: LucideIcon;
  label: string;
  /** For the tab bar, where there is little room. */
  shortLabel?: string;
  href: string;
  /** Kept on the tab bar; the others sit under "Thêm" there. */
  isTab?: boolean;
}

/** The same menu as the app picture on the home page. */
export const NAV_ITEMS: NavItem[] = [
  { icon: LayoutDashboard, label: 'Tổng quan', href: PATHS.dashboard, isTab: true },
  { icon: CreditCard, label: 'Khoản nợ', href: PATHS.debts, isTab: true },
  { icon: Route, label: 'Kế hoạch trả nợ', href: PATHS.plan },
  { icon: Wallet, label: 'Chi tiêu và ví', shortLabel: 'Chi tiêu', href: PATHS.spending, isTab: true },
  { icon: Sprout, label: 'Đầu tư', href: PATHS.investments },
  { icon: MessageCircle, label: 'Trợ lý AI', href: PATHS.assistant },
  { icon: Settings, label: 'Cài đặt', href: PATHS.settings },
];
