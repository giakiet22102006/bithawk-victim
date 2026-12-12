import { formatDay } from './date.ts';
import type { getDue } from './debts';

type Due = ReturnType<typeof getDue>;

/** The app reminds people this many days ahead, as promised on the landing page. */
const REMINDER_DAYS = 3;
export const isDueSoon = ({ daysLeft }: Due) => daysLeft <= REMINDER_DAYS;

export const getDueTone = (due: Due) => (due.daysLeft < 0 ? 'red' : isDueSoon(due) ? 'warm' : 'sky');

export function describeDue({ date, daysLeft }: Due) {
  if (daysLeft < 0) return `Quá hạn ${-daysLeft} ngày`;
  if (daysLeft === 0) return 'Đến hạn hôm nay';
  return `Còn ${daysLeft} ngày, hạn ${formatDay(date)}`;
}
