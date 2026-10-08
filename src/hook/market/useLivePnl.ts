import { useState, useEffect, useMemo } from 'react';
import { subscribePnl } from '../../services/market/pnl.registry';
import { seciliParaDili, yuzdeSabit } from '../../sk/sayi/sayi';

export const useLivePnL = (
  positionId: string,
  initialPnl: string | number,
  marginUsd: string | number,
) => {
  const startPnl = useMemo(() => Number(initialPnl) || 0, [initialPnl]);
  const margin = useMemo(() => Number(marginUsd) || 0, [marginUsd]);

  const [currentPnl, setCurrentPnl] = useState<number>(startPnl);

  useEffect(() => {
    if (!positionId) return;

    const unsubscribe = subscribePnl(positionId, data => {
      setCurrentPnl(data.pnl);
    });

    return unsubscribe;
  }, [positionId]);

  const pnlPercent = margin !== 0 ? (currentPnl / margin) * 100 : 0;
  const isProfit = currentPnl >= 0;

  return {
    pnl: currentPnl,
    pnlPercent,
    isProfit,
    formattedPnl: `${isProfit ? '+' : ''}${currentPnl.toFixed(2)}`,
    formattedPercent: `${isProfit ? '+' : ''}${yuzdeSabit(pnlPercent, seciliParaDili())}`,
  };
};
