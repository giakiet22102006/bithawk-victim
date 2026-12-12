import { formatDay } from './date.ts';
import { readPreferences } from './preferences.ts';
import type { getDue } from './debts';

type Due = ReturnType<typeof getDue>;

/** How far ahead counts as soon is the user's choice in the settings. */
export const isDueSoon = ({ daysLeft }: Due) => daysLeft <= readPreferences().reminderDays;

export const getDueTone = (due: Due) => (due.daysLeft < 0 ? 'red' : isDueSoon(due) ? 'warm' : 'sky');

export function describeDue({ date, daysLeft }: Due) {
  if (daysLeft < 0) return `Quá hạn ${-daysLeft} ngày`;
  if (daysLeft === 0) return 'Đến hạn hôm nay';
  return `Còn ${daysLeft} ngày, hạn ${formatDay(date)}`;
}
