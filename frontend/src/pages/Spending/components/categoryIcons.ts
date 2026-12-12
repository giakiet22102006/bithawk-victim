import {
  Banknote,
  Bike,
  Briefcase,
  CreditCard,
  Gamepad2,
  HandCoins,
  HeartPulse,
  House,
  ShoppingBag,
  Utensils,
  type LucideIcon,
} from 'lucide-react';
import type { SpendingCategory } from '@/types/spending';

export const CATEGORY_ICONS: Record<SpendingCategory, LucideIcon> = {
  home: House,
  food: Utensils,
  move: Bike,
  shop: ShoppingBag,
  health: HeartPulse,
  fun: Gamepad2,
  family: HandCoins,
  debt: CreditCard,
  salary: Briefcase,
  side: Banknote,
};
