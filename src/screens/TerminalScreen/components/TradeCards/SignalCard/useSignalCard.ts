import { useMemo } from 'react';
import { IPosition } from '../../../../../services/market/market.types';
import { useSatirPnl } from '../../../../../hook/market/useSatirPnl';
import { useLiveTicker } from '../../../../../hook/useLiveTicker';
import { formatSmartPrice } from '../../../../../utils/formatter';
import { p1xKisa, p1xIsaretli } from '../../../../../sk/para/sanalDolar';
import { seciliParaDili, yuzdeSabit } from '../../../../../sk/sayi/sayi';

export function useSignalCard(position: IPosition) {
  const { price: currentPrice, formattedPrice: formattedCurrentPrice } =
    useLiveTicker(position.symbol);

  // X165: SK_1 satırı Server'ın değeri + yaşı (tek ev `useSatirPnl`); öteki satır bugünkü yol.
  const { pnl, pnlPercent, isProfit, yas } = useSatirPnl({
    positionId: position.id,
    symbol: position.symbol,
    entryPrice: Number(position.entryPrice),
    leverage: 1,
    side: 'LONG',
    sizeUsd: Number(position.sizeUsd),
    pnlUsd: position.pnlUsd,
    rulesVersion: position.rulesVersion,
    pnlAsOf: position.pnlAsOf,
  });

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
    yas,
  };
}
