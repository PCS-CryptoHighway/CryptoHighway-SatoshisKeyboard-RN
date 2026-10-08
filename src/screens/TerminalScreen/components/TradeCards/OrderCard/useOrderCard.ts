import { useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { IOrder } from '../../../../../services/market/market.types';
import { formatSmartPrice } from '../../../../../utils/formatter';
import { p1xKisa, seciliParaDili } from '../../../../../sk/para/sanalDolar';

export function useOrderCard(id: string) {
  const queryClient = useQueryClient();

  const order = useMemo(() => {
    const data = queryClient.getQueryData<any>(['market-feed', 'orders']);
    if (!data?.pages) return null;
    for (const page of data.pages) {
      const found = page.data?.find((o: IOrder) => o.id === id);
      if (found) return found as IOrder;
    }
    return null;
  }, [id, queryClient]);

  const dil = seciliParaDili();
  // Teminat ve boyut P1X defteridir (Server `activeMission.controller.ts:46-48`; 100 P1X = $1)
  // → `p1xKisa`/`p1xIsaretli`; fiyatlar gerçek $ (aynen).
  const formatted = useMemo(() => {
    if (!order) return null;

    const backendLiqPrice = parseFloat(order.liquidationPrice);
    const liqPrice =
      backendLiqPrice > 0
        ? '$' + formatSmartPrice(backendLiqPrice)
        : (() => {
            const limitPriceNum = parseFloat(order.price ?? order.entryPrice);
            const leverage = Number(order.leverage) || 0;
            if (limitPriceNum > 0 && leverage > 0) {
              const liqRaw =
                order.side === 'LONG'
                  ? limitPriceNum * (1 - 1 / leverage)
                  : limitPriceNum * (1 + 1 / leverage);
              return liqRaw > 0 ? '$' + formatSmartPrice(liqRaw) : '-';
            }
            return '-';
          })();
    return {
      value: p1xKisa(order.marginUsd, dil),
      limitPrice: '$' + formatSmartPrice(order.price ?? order.entryPrice),
      size: p1xKisa(order.sizeUsd, dil),
      liqPrice: liqPrice,
    };
  }, [order, dil]);

  return {
    order,
    formatted,
    isLoading: !order,
  };
}
