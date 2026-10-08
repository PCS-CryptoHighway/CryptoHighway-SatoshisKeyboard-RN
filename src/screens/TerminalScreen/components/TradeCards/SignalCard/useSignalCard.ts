import { useMemo } from 'react';
import { IPosition } from '../../../../../services/market/market.types';
import { useCalculatedPnL } from '../../../../../hook/useCalculatedPnl';
import { useLiveTicker } from '../../../../../hook/useLiveTicker';
import { formatSmartPrice } from '../../../../../utils/formatter';
import { p1xKisa, p1xIsaretli } from '../../../../../sk/para/sanalDolar';
import { seciliParaDili, yuzdeSabit } from '../../../../../sk/sayi/sayi';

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

  const dil = seciliParaDili();
  // Teminat, boyut ve PnL P1X defteridir (Server `activeMission.controller.ts:46-48`; 100 P1X = $1)
  // → `p1xKisa`/`p1xIsaretli`; fiyatlar gerçek $ (aynen).
  const formatted = useMemo(() => {
    return {
      value: p1xKisa(position.marginUsd, dil),
      entryPrice: '$' + formatSmartPrice(position.entryPrice),
      currentPrice:
        currentPrice > 0 ? '$' + formattedCurrentPrice : '-',
      size: p1xKisa(position.sizeUsd, dil),
      pnlUsd: p1xIsaretli(pnl, dil),
      pnlPercent: `${isProfit ? '+' : ''}${yuzdeSabit(Math.abs(pnlPercent), dil)}`,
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
    dil,
  ]);

  return {
    formatted,
    isProfit,
  };
}
