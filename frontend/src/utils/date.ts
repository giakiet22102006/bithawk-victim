const pad = (value: number) => String(value).padStart(2, '0');

/** YYYY-MM-DD in the user's own time zone. */
export const toDateString = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** Midnight in the user's own time zone. */
export function parseDate(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** Calendar days from one date to another, negative when it has passed. */
export const countDays = (from: Date, to: Date) =>
  Math.round(
    (Date.UTC(to.getFullYear(), to.getMonth(), to.getDate()) -
      Date.UTC(from.getFullYear(), from.getMonth(), from.getDate())) /
      86_400_000,
  );

/** "8/2028" for the calendar month `months` after `from`. */
export function formatMonth(months: number, from = new Date()) {
  const date = new Date(from.getFullYear(), from.getMonth() + months);
  return `${date.getMonth() + 1}/${date.getFullYear()}`;
}

/** "15/12" */
export const formatDay = (date: Date) => `${date.getDate()}/${date.getMonth() + 1}`;

/** "15/12/2026" */
export const formatDate = (date: Date) => `${formatDay(date)}/${date.getFullYear()}`;

const longDay = new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: 'numeric', month: 'long' });
/** "Thứ Bảy, 12 tháng 12" */
export const formatLongDay = (date: Date) => longDay.format(date);
