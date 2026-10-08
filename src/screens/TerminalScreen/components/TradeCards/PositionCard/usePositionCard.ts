import { useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { IPosition } from '../../../../../services/market/market.types';
import { useCalculatedPnL } from '../../../../../hook/useCalculatedPnl';
import { useLiveTicker } from '../../../../../hook/useLiveTicker';
import { formatSmartPrice } from '../../../../../utils/formatter';
import { p1xKisa, p1xIsaretli } from '../../../../../sk/para/sanalDolar';
import { seciliParaDili, yuzdeSabit } from '../../../../../sk/sayi/sayi';

export function usePositionCard(id: string) {
  const queryClient = useQueryClient();

  const position = useMemo(() => {
    const data = queryClient.getQueryData<any>(['market-feed', 'positions']);
    if (!data?.pages) return null;
    for (const page of data.pages) {
      const found = page.data?.find((p: IPosition) => p.id === id);
      if (found) return found as IPosition;
    }
    return null;
  }, [id, queryClient]);

  const { price: markPrice, formattedPrice: formattedMarkPrice } =
    useLiveTicker(position?.symbol);

  const { pnl, pnlPercent, isProfit, formattedPercent } = useCalculatedPnL(
    position?.symbol ?? '',
    Number(position?.entryPrice ?? 0),
    position?.leverage ?? 1,
    position?.side ?? 'LONG',
    Number(position?.sizeUsd ?? 0),
    position?.pnlUsd ?? '0',
  );

  const dil = seciliParaDili();
  // Teminat, boyut ve PnL P1X defteridir (Server `activeMission.controller.ts:46-48`; 100 P1X = $1)
  // → `p1xKisa`/`p1xIsaretli`; fiyatlar gerçek $ (aynen).
  const formatted = useMemo(() => {
    if (!position) return null;
    return {
      value: p1xKisa(position.marginUsd, dil),
      entryPrice: '$' + formatSmartPrice(position.entryPrice),
      markPrice: markPrice > 0 ? '$' + formattedMarkPrice : '-',
      liqPrice: '$' + formatSmartPrice(position.liquidationPrice),
      size: p1xKisa(position.sizeUsd, dil),
      pnlUsd: p1xIsaretli(pnl, dil),
      pnlPercent: `${isProfit ? '+' : ''}${yuzdeSabit(Math.abs(pnlPercent), dil)}`,
    };
  }, [position, markPrice, formattedMarkPrice, pnl, pnlPercent, isProfit, dil]);

  return {
    position,
    formatted,
    isProfit,
    isLoading: !position,
  };
}
