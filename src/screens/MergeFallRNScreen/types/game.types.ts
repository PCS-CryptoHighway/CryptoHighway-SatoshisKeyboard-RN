export interface CoinTierConfig {
  tier: number;
  name: string;
  symbol: string;
  color: string;
  radius: number;
  scoreValue: number;
}

export interface RenderCoin {
  id: number; // matter-js body id
  tier: number;
  x: number;
  y: number;
  radius: number;
  color: string;
  name: string;
  symbol: string;
  merging: boolean;
}

export type GameStatus = 'idle' | 'dropping' | 'gameOver';

export interface BasketLayout {
  x: number;
  y: number;
  width: number;
  height: number;
}
