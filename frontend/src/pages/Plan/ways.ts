export type PlanWay = 'avalanche' | 'snowball';

export const PLAN_WAYS = {
  avalanche: {
    name: 'Lãi cao trước',
    why: 'Tiền dư dồn vào khoản lãi cao nhất. Thường tốn ít tiền lãi nhất.',
  },
  snowball: {
    name: 'Khoản nhỏ trước',
    why: 'Tiền dư dồn vào khoản nợ nhỏ nhất. Sớm xong một khoản, dễ giữ động lực.',
  },
  minimum: { name: 'Chỉ trả tối thiểu', why: '' },
};

/** Ties a flag on the mountain to its lane below. */
export const getLaneId = (debtId: string) => `lane-${debtId}`;
