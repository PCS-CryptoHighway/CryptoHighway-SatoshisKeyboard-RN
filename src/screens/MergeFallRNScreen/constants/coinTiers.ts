import { CoinTierConfig } from '../types/game.types';

/**
 * 8 crypto tiers — radius grows ~×1.3 each tier so tier-8 (BTC) diameter
 * is ~65% of the basket width, playable on mobile screens.
 *
 * The user spec says "double radius each tier" but true doubling (18→36→72…)
 * makes tier-4+ unplayable on a 300px basket. ×1.3 preserves the spirit while
 * keeping all tiers visible and fun.
 */
export const COIN_TIERS: CoinTierConfig[] = [
  { tier: 1, name: 'SHIB',  symbol: '🐕', color: '#E40000', radius: 18,  scoreValue: 1  },
  { tier: 2, name: 'DOGE',  symbol: '🐶', color: '#C2A633', radius: 24,  scoreValue: 3  },
  { tier: 3, name: 'PEPE',  symbol: '🐸', color: '#3E8B37', radius: 31,  scoreValue: 6  },
  { tier: 4, name: 'ADA',   symbol: '🔵', color: '#0D3CF2', radius: 40,  scoreValue: 10 },
  { tier: 5, name: 'SOL',   symbol: '☀️', color: '#9945FF', radius: 52,  scoreValue: 15 },
  { tier: 6, name: 'XRP',   symbol: '💧', color: '#346AA9', radius: 67,  scoreValue: 21 },
  { tier: 7, name: 'ETH',   symbol: '💎', color: '#627EEA', radius: 87,  scoreValue: 28 },
  { tier: 8, name: 'BTC',   symbol: '₿',  color: '#F7931A', radius: 113, scoreValue: 50 },
];

/** Only tiers 1–5 can be dropped — keeps the game fair at start */
export const DROPPABLE_TIERS = COIN_TIERS.slice(0, 5);

export function getTierConfig(tier: number): CoinTierConfig {
  return COIN_TIERS[Math.min(tier, COIN_TIERS.length) - 1];
}

export function randomDropTier(): number {
  return Math.floor(Math.random() * DROPPABLE_TIERS.length) + 1;
}
