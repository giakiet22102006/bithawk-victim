import type { AssetId, Allocation, Horizon, RiskProfile } from '../types/investment';

/* The allocation tables of FinSight (`investmentConstants.ts`), also shown on the home page. */

export const RISK_PROFILES = [
  { id: 'low', label: 'Thận trọng' },
  { id: 'medium', label: 'Cân bằng' },
  { id: 'high', label: 'Mạo hiểm' },
] as const;

export const HORIZONS = [
  { id: 'short', label: 'Dưới 1 năm' },
  { id: 'medium', label: '1 đến 5 năm' },
  { id: 'long', label: 'Trên 5 năm' },
] as const;

interface Asset {
  label: string;
  /** For small shapes. */
  shortLabel?: string;
  /** Background and text classes. */
  fill: string;
  text: string;
  /** Expected yearly return, and how far a bad or good year lands from it, as fractions. */
  expected: number;
  bad: number;
  good: number;
}

export const ASSETS: Record<AssetId, Asset> = {
  savings: { label: 'Tiết kiệm', fill: 'bg-cobalt', text: 'text-white', expected: 0.05, bad: 0.048, good: 0.052 },
  gold: { label: 'Vàng', fill: 'bg-cost', text: 'text-[#3a2300]', expected: 0.065, bad: -0.115, good: 0.245 },
  bonds: { label: 'Trái phiếu', fill: 'bg-haze', text: 'text-night', expected: 0.058, bad: 0.018, good: 0.098 },
  stocks: { label: 'Cổ phiếu', fill: 'bg-night', text: 'text-white', expected: 0.1, bad: -0.12, good: 0.32 },
  crypto: {
    label: 'Tiền mã hoá',
    shortLabel: 'Tiền số',
    fill: 'bg-sky',
    text: 'text-night',
    expected: 0.2,
    bad: -0.6,
    good: 1.5,
  },
};

export const ASSET_IDS = Object.keys(ASSETS) as AssetId[];

export const BASE_ALLOCATIONS: Record<RiskProfile, Allocation> = {
  low: { savings: 55, gold: 25, bonds: 15, stocks: 5, crypto: 0 },
  medium: { savings: 30, gold: 20, bonds: 15, stocks: 30, crypto: 5 },
  high: { savings: 10, gold: 15, bonds: 5, stocks: 55, crypto: 15 },
};

/** Points added to the base weights. */
export const HORIZON_OVERLAYS: Record<Horizon, Partial<Allocation>> = {
  short: { savings: 10, stocks: -5, crypto: -5 },
  medium: {},
  long: { savings: -10, stocks: 7, bonds: 3 },
};

/** How the market's mood, a fear and greed score of 0-100, moves the weights. */
export const SENTIMENT_BANDS: { max: number; label: string; overlay: Partial<Allocation>; advice: string }[] = [
  {
    max: 20,
    label: 'Sợ hãi cực độ',
    overlay: { savings: 10, stocks: -5, crypto: -5 },
    advice: 'Thị trường đang sợ hãi cực độ. Ưu tiên bảo toàn vốn, giữ nhiều tiền dễ rút và chỉ mua dần từng phần.',
  },
  {
    max: 40,
    label: 'Sợ hãi',
    overlay: { savings: 5, stocks: -3, crypto: -2 },
    advice: 'Thị trường đang e ngại. Phân bổ thận trọng hơn, giữ thêm tiết kiệm để an toàn.',
  },
  {
    max: 59,
    label: 'Trung lập',
    overlay: {},
    advice: 'Thị trường cân bằng. Phân bổ theo khẩu vị của bạn là hợp lý, nhớ cân lại định kỳ.',
  },
  {
    max: 74,
    label: 'Tham lam',
    overlay: { savings: -3, stocks: 3 },
    advice: 'Thị trường đang hưng phấn. Thận trọng với tiền mã hoá và cổ phiếu đầu cơ.',
  },
  {
    max: 100,
    label: 'Tham lam cực độ',
    overlay: { savings: -5, stocks: 3, crypto: 2 },
    advice: 'Thị trường đang tham lam cực độ, thường là dấu hiệu đỉnh ngắn hạn. Cân nhắc giảm tài sản rủi ro.',
  },
];
