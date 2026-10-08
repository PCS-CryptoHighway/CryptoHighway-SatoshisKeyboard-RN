import i18n from '../../../../../localization/i18n';
import { useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ITrades } from '../../../../../services/market/market.types';
import { formatSmartPrice } from '../../../../../utils/formatter';
import { formatNumberShort } from '../../../../../utils/price';
import { seciliParaDili, yuzdeSabit } from '../../../../../sk/sayi/sayi';

const closeReasonLabel = (reason: string): string => {
  switch (reason) {
    case 'MANUAL':
      return i18n.t('tradeCards.closeReasons.manual');
    case 'LIQUIDATION':
      return i18n.t('tradeCards.closeReasons.liquidation');
    case 'STOP_LOSS':
      return i18n.t('tradeCards.closeReasons.stopLoss');
    case 'TAKE_PROFIT':
      return i18n.t('tradeCards.closeReasons.takeProfit');
    default:
      return reason;
  }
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
  const formatted = useMemo(() => {
    if (!trade) return null;

    const pnl = Number(trade.pnlUsd) || 0;
    const margin = Number(trade.marginUsd) || 0;
    const leverage = trade.leverage || 1;
    const pnlPercent = margin !== 0 ? (pnl / margin) * 100 : 0;
    const isProfit = pnl >= 0;

    return {
      value: '$' + formatNumberShort(trade.marginUsd),
      entryPrice: '$' + formatSmartPrice(trade.entryPrice),
      closePrice: '$' + formatSmartPrice(trade.closePrice),
      size: '$' + formatNumberShort(trade.sizeUsd),
      pnlUsd: `${isProfit ? '+' : ''}$${formatSmartPrice(Math.abs(pnl))}`,
      pnlPercent: `${isProfit ? '+' : ''}${yuzdeSabit(Math.abs(pnlPercent), dil)}`,
      closeReason: closeReasonLabel(trade.closeReason),
      isProfit,
    };
  }, [trade, dil, i18n.language]);

  return {
    trade,
    formatted,
    isLoading: !trade,
  };
}
