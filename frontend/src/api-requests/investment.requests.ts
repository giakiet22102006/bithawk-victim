import type { Holding } from '@/types/investment';
import { formatDate, formatMonth } from '@/utils/date';

/** Stands in for the investing API: a sample portfolio and a sample reading of the fear and greed index. */
export async function investmentRequest(today: Date): Promise<{ holdings: Holding[]; sentiment: number }> {
  const maturity = new Date(today.getFullYear(), today.getMonth() + 3, 14);
  return {
    sentiment: 38,
    holdings: [
      {
        id: 'savings',
        asset: 'savings',
        name: 'Sổ tiết kiệm 6 tháng',
        note: `Vietcombank, đáo hạn ${formatDate(maturity)}`,
        paid: 10_000_000,
        value: 10_250_000,
      },
      {
        id: 'gold',
        asset: 'gold',
        name: 'Vàng nhẫn 5 phân',
        note: `Mua tháng ${formatMonth(-4, today)}`,
        paid: 4_000_000,
        value: 4_310_000,
      },
      {
        id: 'fund',
        asset: 'stocks',
        name: 'Chứng chỉ quỹ cổ phiếu',
        note: 'Góp 500 nghìn mỗi tháng',
        paid: 2_500_000,
        value: 2_385_000,
      },
    ],
  };
}
