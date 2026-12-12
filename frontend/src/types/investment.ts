export type AssetId = 'savings' | 'gold' | 'bonds' | 'stocks' | 'crypto';
export type RiskProfile = 'low' | 'medium' | 'high';
export type Horizon = 'short' | 'medium' | 'long';
/** Share of the money per asset, in %. */
export type Allocation = Record<AssetId, number>;

export interface Holding {
  id: string;
  asset: AssetId;
  name: string;
  note: string;
  /** VND put in. */
  paid: number;
  /** VND it is worth now. */
  value: number;
}
