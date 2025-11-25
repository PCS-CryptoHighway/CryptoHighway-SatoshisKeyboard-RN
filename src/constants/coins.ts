export const POPULAR_COINS = [
  'BTC',
  'ETH',
  'SOL',
  'XRP',
  'DOGE',
  'ADA',
  'BNB',
  'AVAX',
  'DOT',
  'MATIC',
] as const;

export type PopularCoinSymbol = (typeof POPULAR_COINS)[number];
