export type PnlFilterType = 'all' | '24h' | '7d' | '1m';

export const PnlFilterList: PnlFilterType[] = ['all', '24h', '7d', '1m'];

export type PositionFilterType = 'all' | 'open' | 'closed';

export const PositionFilterList: PositionFilterType[] = [
  'all',
  'open',
  'closed',
];
