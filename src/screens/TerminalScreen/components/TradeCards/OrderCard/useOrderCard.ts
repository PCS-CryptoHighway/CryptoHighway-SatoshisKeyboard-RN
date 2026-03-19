import { useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { IOrder } from '../../../../../services/market/market.types';
import { formatSmartPrice } from '../../../../../utils/formatter';
import { formatNumberShort } from '../../../../../utils/price';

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
              const raw =
                order.side === 'LONG'
                  ? limitPriceNum * (1 - 1 / leverage)
                  : limitPriceNum * (1 + 1 / leverage);
              return raw > 0 ? '$' + formatSmartPrice(raw) : '-';
            }
            return '-';
          })();
    return {
      value: '$' + formatNumberShort(order.marginUsd),
      limitPrice: '$' + formatSmartPrice(order.price ?? order.entryPrice),
      size: '$' + formatNumberShort(order.sizeUsd),
      liqPrice: liqPrice,
    };
  }, [order]);

  return {
    order,
    formatted,
    isLoading: !order,
  };
}
