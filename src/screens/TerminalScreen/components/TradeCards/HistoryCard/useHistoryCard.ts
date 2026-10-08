import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { useQueryClient } from '@tanstack/react-query';
import { ITrades } from '../../../../../services/market/market.types';
import { formatSmartPrice } from '../../../../../utils/formatter';
import { formatNumberShort } from '../../../../../utils/price';
import { seciliParaDili, yuzdeSabit } from '../../../../../sk/sayi/sayi';

const closeReasonLabel = (reason: string, t: TFunction): string => {
  switch (reason) {
    case 'MANUAL':
      return t('tradeCards.closeReasons.manual');
    case 'LIQUIDATION':
      return t('tradeCards.closeReasons.liquidation');
    case 'STOP_LOSS':
      return t('tradeCards.closeReasons.stopLoss');
    case 'TAKE_PROFIT':
      return t('tradeCards.closeReasons.takeProfit');
    default:
      return reason;
  }
};

export function useHistoryCard(id: string) {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const trade = useMemo(() => {
    const data = queryClient.getQueryData<any>(['market-feed', 'trades']);
    if (!data?.pages) return null;
    for (const page of data.pages) {
      const found = page.data?.find((islem: ITrades) => islem.id === id);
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
      closeReason: closeReasonLabel(trade.closeReason, t),
      isProfit,
    };
  }, [trade, dil, t]);

  return {
    trade,
    formatted,
    isLoading: !trade,
  };
}
