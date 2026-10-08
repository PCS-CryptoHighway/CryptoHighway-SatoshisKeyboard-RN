import { useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ITrades } from '../../../../../services/market/market.types';
import { formatSmartPrice } from '../../../../../utils/formatter';
import { p1xKisa, p1xIsaretli } from '../../../../../sk/para/sanalDolar';
import { seciliParaDili, yuzdeSabit } from '../../../../../sk/sayi/sayi';

const CLOSE_REASON_LABELS: Record<string, string> = {
  MANUAL: 'Manual',
  LIQUIDATION: 'Liquidation',
  STOP_LOSS: 'Stop Loss',
  TAKE_PROFIT: 'Take Profit',
};

export function useHistoryCard(id: string) {
  const queryClient = useQueryClient();

  const trade = useMemo(() => {
    const data = queryClient.getQueryData<any>(['market-feed', 'trades']);
    if (!data?.pages) return null;
    for (const page of data.pages) {
      const found = page.data?.find((t: ITrades) => t.id === id);
      if (found) return found as ITrades;
    }
    return null;
  }, [id, queryClient]);

  const dil = seciliParaDili();
  // Teminat, boyut ve PnL P1X defteridir (Server `activeMission.controller.ts:46-48`; 100 P1X = $1)
  // → `p1xKisa`/`p1xIsaretli`; fiyatlar gerçek $ (aynen).
  const formatted = useMemo(() => {
    if (!trade) return null;

    const pnl = Number(trade.pnlUsd) || 0;
    const margin = Number(trade.marginUsd) || 0;
    const leverage = trade.leverage || 1;
    const pnlPercent = margin !== 0 ? (pnl / margin) * 100 : 0;
    const isProfit = pnl >= 0;

    return {
      value: p1xKisa(trade.marginUsd, dil),
      entryPrice: '$' + formatSmartPrice(trade.entryPrice),
      closePrice: '$' + formatSmartPrice(trade.closePrice),
      size: p1xKisa(trade.sizeUsd, dil),
      pnlUsd: p1xIsaretli(pnl, dil),
      pnlPercent: `${isProfit ? '+' : ''}${yuzdeSabit(Math.abs(pnlPercent), dil)}`,
      closeReason: CLOSE_REASON_LABELS[trade.closeReason] ?? trade.closeReason,
      isProfit,
    };
  }, [trade, dil]);

  return {
    trade,
    formatted,
    isLoading: !trade,
  };
}
