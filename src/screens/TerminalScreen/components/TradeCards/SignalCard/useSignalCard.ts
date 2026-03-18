import { useMemo } from 'react';
import { IPosition } from '../../../../../services/market/market.types';
import { useCalculatedPnL } from '../../../../../hook/useCalculatedPnl';
import { useLiveTicker } from '../../../../../hook/useLiveTicker';
import { formatSmartPrice } from '../../../../../utils/formatter';
import { formatNumberShort } from '../../../../../utils/price';

export function useSignalCard(position: IPosition) {
  const { price: currentPrice, formattedPrice: formattedCurrentPrice } =
    useLiveTicker(position.symbol);

  const { pnl, pnlPercent, isProfit } = useCalculatedPnL(
    position.symbol,
    Number(position.entryPrice),
    1,
    'LONG',
    Number(position.sizeUsd),
    position.pnlUsd,
  );

  const formatted = useMemo(() => {
    return {
      value: '$' + formatNumberShort(position.marginUsd),
      entryPrice: '$' + formatSmartPrice(position.entryPrice),
      currentPrice:
        currentPrice > 0 ? '$' + formattedCurrentPrice : '-',
      size: '$' + formatNumberShort(position.sizeUsd),
      pnlUsd: `${isProfit ? '+' : ''}$${formatSmartPrice(Math.abs(pnl))}`,
      pnlPercent: `${isProfit ? '+' : ''}%${Math.abs(pnlPercent).toFixed(2)}`,
    };
  }, [
    position.marginUsd,
    position.entryPrice,
    position.sizeUsd,
    currentPrice,
    formattedCurrentPrice,
    pnl,
    pnlPercent,
    isProfit,
  ]);

  return {
    formatted,
    isProfit,
  };
}
