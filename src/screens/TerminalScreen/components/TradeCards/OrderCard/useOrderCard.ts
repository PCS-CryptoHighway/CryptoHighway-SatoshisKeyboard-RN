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
    return {
      value: '$' + formatNumberShort(order.marginUsd),
      limitPrice: '$' + formatSmartPrice(order.entryPrice),
      size: '$' + formatNumberShort(order.sizeUsd),
      liqPrice: '$' + formatSmartPrice(order.liquidationPrice),
    };
  }, [order]);

  return {
    order,
    formatted,
    isLoading: !order,
  };
}
