const decimal = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 });
const integer = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 });

export const formatVnd = (amount: number) => `${integer.format(amount)} đ`;
export const formatMillions = (amount: number) => `${decimal.format(amount / 1_000_000)} triệu`;
export const formatPercent = (value: number) => `${decimal.format(value)}%`;
export const formatMonths = (months: number) => `${integer.format(months)} tháng`;
