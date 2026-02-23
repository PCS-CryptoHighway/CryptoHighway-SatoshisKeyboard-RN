import { useCallback, useRef } from 'react';
import { getTierConfig, randomDropTier } from '../constants/coinTiers';
import { GAME_CONFIG } from '../constants/gameConfig';
import { useMergeFallRNStore } from '../stores/mergeFallRNStore';
import { BasketLayout } from '../types/game.types';

interface UseDropCoinParams {
  basket: BasketLayout;
  addCoin: (x: number, y: number, tier: number) => number | null;
}

export function useDropCoin({ basket, addCoin }: UseDropCoinParams) {
  const cooldownRef = useRef(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentTier = useMergeFallRNStore(s => s.currentTier);
  const nextTier = useMergeFallRNStore(s => s.nextTier);
  const dropX = useMergeFallRNStore(s => s.dropX);
  const gameStatus = useMergeFallRNStore(s => s.gameStatus);
  const setCurrentTier = useMergeFallRNStore(s => s.setCurrentTier);
  const setNextTier = useMergeFallRNStore(s => s.setNextTier);
  const setGameStatus = useMergeFallRNStore(s => s.setGameStatus);

  const drop = useCallback(() => {
    if (gameStatus !== 'idle' || cooldownRef.current) return;

    const cfg = getTierConfig(currentTier);
    // Spawn just above basket opening
    const spawnY = basket.y - cfg.radius - 4;

    addCoin(dropX, spawnY, currentTier);

    cooldownRef.current = true;
    setGameStatus('dropping');

    // Clear any pending timeout before setting a new one
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    timeoutRef.current = setTimeout(() => {
      timeoutRef.current = null;
      cooldownRef.current = false;
      // Don't override game over — if the engine triggered it while this
      // timeout was pending, leave it as-is so the overlay stays visible.
      if (useMergeFallRNStore.getState().gameStatus === 'gameOver') return;
      setCurrentTier(nextTier);
      setNextTier(randomDropTier());
      setGameStatus('idle');
    }, GAME_CONFIG.DROP_COOLDOWN_MS);
  }, [gameStatus, dropX, currentTier, nextTier, basket.y, addCoin, setCurrentTier, setNextTier, setGameStatus]);

  return { drop };
}
