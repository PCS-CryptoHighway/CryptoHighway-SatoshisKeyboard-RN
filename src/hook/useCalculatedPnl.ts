import { useMemo } from 'react';
import { useLiveTicker } from './useLiveTicker';

export const useCalculatedPnL = (
  symbol: string,
  entryPrice: number,
  leverage: number,
  side: 'LONG' | 'SHORT',
  sizeUsd: number,
  pnlSnapshot: string | number,
) => {
  const { price: currentPrice } = useLiveTicker(symbol);

  return useMemo(() => {
    if (!currentPrice || currentPrice === 0 || !entryPrice) {
      const initialPnl = Number(pnlSnapshot) || 0;
      const isProfit = initialPnl >= 0;

      const margin = sizeUsd / leverage;
      const initialPnlPercent = margin !== 0 ? (initialPnl / margin) * 100 : 0;

      return {
        pnl: initialPnl,
        pnlPercent: initialPnlPercent,
        formattedPercent: `${isProfit ? '+' : ''}${initialPnlPercent.toFixed(
          2,
        )}%`,
        isProfit,
      };
    }

    const priceDiff =
      side === 'LONG' ? currentPrice - entryPrice : entryPrice - currentPrice;

    const priceChangeRatio = priceDiff / entryPrice;

    const pnlAmount = sizeUsd * priceChangeRatio;

    const pnlPercent = priceChangeRatio * leverage * 100;

    const isProfit = pnlAmount >= 0;

    return {
      pnl: Number(pnlAmount.toFixed(2)),
      pnlPercent: Number(pnlPercent.toFixed(2)),
      isProfit,
      formattedPercent: `${isProfit ? '+' : ''}${pnlPercent.toFixed(2)}%`,
    };
  }, [currentPrice, entryPrice, leverage, side, sizeUsd, pnlSnapshot]);
};
