import { useCallback, useMemo } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { IOrder, IOrderCreate } from '../../services/market/market.types';
import { createOrder } from '../../services/market/market.service';
import { AppError } from '../../utils/error';
import { useOpenOrderStore } from '../../store/openOrderStore';

export const OPEN_ORDERS_QUERY_KEY = ['orders', 'pending'];

const buildOrderPayload = (side: IOrderCreate['side']): IOrderCreate => {
  const state = useOpenOrderStore.getState();

  if (!state.symbol) {
    throw new Error('Symbol is not selected');
  }

  if (state.type === 'LIMIT' && !state.price) {
    throw new Error('Limit price is required for limit orders');
  }

  const payload: IOrderCreate = {
    symbol: state.symbol,
    side,
    type: state.type,
    mode: state.mode,
    marginUsd: state.marginUsd,
    leverage: state.leverage,
  };

  if (state.type === 'LIMIT' && state.price) {
    payload.price = state.price;
  }

  return payload;
};

export const useOpenOrder = () => {
  const queryClient = useQueryClient();
  const resetStore = useOpenOrderStore(state => state.reset);

  const mutation = useMutation<IOrder, AppError, IOrderCreate>({
    mutationFn: variables => createOrder(variables),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: OPEN_ORDERS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      resetStore({ keepSymbol: true });
    },
  });

  const submit = useCallback(
    (side: IOrderCreate['side']) => {
      try {
        const payload = buildOrderPayload(side);
        mutation.mutate(payload);
      } catch (error) {
        console.warn('useOpenOrder submit aborted', error);
      }
    },
    [mutation],
  );

  const submitLong = useCallback(() => submit('LONG'), [submit]);
  const submitShort = useCallback(() => submit('SHORT'), [submit]);

  return useMemo(
    () => ({
      submitLong,
      submitShort,
      isSubmitting: mutation.isPending,
      error: mutation.error,
    }),
    [submitLong, submitShort, mutation.isPending, mutation.error],
  );
};
