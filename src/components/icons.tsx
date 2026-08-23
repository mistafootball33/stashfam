import {
  ArrowDownLeft,
  ArrowLeftRight,
  Car,
  Coins,
  Home,
  PiggyBank,
  ShoppingCart,
  Ticket,
  Utensils,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ActivityIcon } from '../state/types';

/** Brand stroke weight for every icon in the product. */
export const STROKE = 1.75;

const ACTIVITY_ICONS: Record<ActivityIcon, LucideIcon> = {
  'arrow-down-left': ArrowDownLeft,
  'arrow-left-right': ArrowLeftRight,
  'shopping-cart': ShoppingCart,
  'piggy-bank': PiggyBank,
  coins: Coins,
  home: Home,
  car: Car,
  utensils: Utensils,
  ticket: Ticket,
};

export function ActivityGlyph({ name, size = 17 }: { name: ActivityIcon; size?: number }) {
  const Glyph = ACTIVITY_ICONS[name] ?? Coins;
  return <Glyph size={size} strokeWidth={STROKE} aria-hidden="true" />;
}
