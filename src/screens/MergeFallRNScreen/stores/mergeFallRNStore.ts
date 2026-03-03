import { create } from 'zustand';
import { GameStatus, RenderCoin } from '../types/game.types';
import { randomDropTier } from '../constants/coinTiers';
import { BASKET_LEFT, BASKET_WIDTH } from '../constants/gameConfig';

interface MergeFallRNStore {
  score: number;
  gameStatus: GameStatus;
  currentTier: number;
  nextTier: number;
  dropX: number;
  renderCoins: RenderCoin[];
  mergingIds: Set<number>;

  addScore: (value: number) => void;
  setGameStatus: (status: GameStatus) => void;
  setCurrentTier: (tier: number) => void;
  setNextTier: (tier: number) => void;
  setDropX: (x: number) => void;
  setRenderCoins: (coins: RenderCoin[]) => void;
  addMergingId: (id: number) => void;
  removeMergingId: (id: number) => void;
  resetGame: () => void;
}

export const useMergeFallRNStore = create<MergeFallRNStore>(set => ({
  score: 0,
  gameStatus: 'idle',
  currentTier: randomDropTier(),
  nextTier: randomDropTier(),
  dropX: BASKET_LEFT + BASKET_WIDTH / 2,
  renderCoins: [],
  mergingIds: new Set(),

  addScore: value => set(s => ({ score: s.score + value })),
  setGameStatus: gameStatus => set({ gameStatus }),
  setCurrentTier: currentTier => set({ currentTier }),
  setNextTier: nextTier => set({ nextTier }),
  setDropX: dropX => set({ dropX }),
  setRenderCoins: renderCoins => set({ renderCoins }),

  addMergingId: id =>
    set(s => ({ mergingIds: new Set([...s.mergingIds, id]) })),
  removeMergingId: id =>
    set(s => {
      const next = new Set(s.mergingIds);
      next.delete(id);
      return { mergingIds: next };
    }),

  resetGame: () =>
    set({
      score: 0,
      gameStatus: 'idle',
      currentTier: randomDropTier(),
      nextTier: randomDropTier(),
      dropX: BASKET_LEFT + BASKET_WIDTH / 2,
      renderCoins: [],
      mergingIds: new Set(),
    }),
}));
