const decimal = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 });
const precise = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });
const integer = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 });

/* Non-breaking spaces keep a number and its unit on one line. */
export const formatVnd = (amount: number) => `${integer.format(amount)}\u00a0đ`;
export const formatMillions = (amount: number) => `${decimal.format(amount / 1_000_000)}\u00a0triệu`;
/** For the user's own amounts, where one decimal would hide real money. */
export const formatAmount = (amount: number) => `${precise.format(amount / 1_000_000)}\u00a0triệu`;
export const formatPercent = (value: number) => `${decimal.format(value)}%`;
export const formatMonths = (months: number) => `${integer.format(months)}\u00a0tháng`;
