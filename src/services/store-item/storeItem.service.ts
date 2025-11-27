import { Params, toQueryParam, toSortParam } from '../apiClient';
import {
  AddStoreItemPayload,
  BidStoreItemPayload,
  IStoreItem,
} from './storeItem.types';
import { apiClient } from '../apiClient';
import { toAppError } from '../../utils/error';
import { createUILogger } from '../../utils/logger';

const logger = createUILogger('Service:Store');

export const getStoreItems = async ({
  cursor,
  limit,
  query,
  search,
  sort,
}: Params) => {
  try {
    const queryParam = toQueryParam(query);
    const sortParam = toSortParam(sort);
    const {
      data,
      error,
      cursor: cursorResponse,
      limit: limitResponse,
    } = await apiClient.get<IStoreItem[]>('/store/items', {
      params: {
        cursor,
        limit,
        query: queryParam,
        search,
        sort: sortParam,
      },
    });
    if (error) {
      throw error;
    }
    logger.info('getStoreItems success', {
      count: data?.length ?? 0,
      cursor: cursorResponse ?? null,
      limit: limitResponse ?? null,
      query: queryParam ?? null,
      sort: sortParam ?? null,
      search: search ?? null,
    });
    return { data, cursor: cursorResponse, limit: limitResponse };
  } catch (error) {
    logger.error('getStoreItems error', error);
    throw toAppError(error);
  }
};

export const buyStoreItem = async (id: string) => {
  try {
    const { error } = await apiClient.post(`/store/items/${id}/purchase`);
    if (error) {
      throw error;
    }
    logger.info('buyStoreItem success', { id });
    return;
  } catch (error) {
    logger.error('buyStoreItem error', error);
    throw toAppError(error);
  }
};

export const bidStoreItem = async (
  id: string,
  { bid, note }: BidStoreItemPayload,
) => {
  try {
    const { error } = await apiClient.post(`/store/items/${id}/bid`, {
      bid,
      note,
    });
    if (error) {
      throw error;
    }
    logger.info('bidStoreItem success', { id, bid, hasNote: Boolean(note) });
    return;
  } catch (error) {
    logger.error('bidStoreItem error', error);
    throw toAppError(error);
  }
};

export const addStoreItems = async ({
  userItemId,
  price,
  quantity,
  note,
}: AddStoreItemPayload) => {
  try {
    const { data, error } = await apiClient.post<IStoreItem>('/store/items', {
      userItemId,
      price,
      quantity,
      note,
    });
    if (error) {
      throw error;
    }
    logger.info('addStoreItems success', { userItemId, quantity });
    return data;
  } catch (error) {
    logger.error('addStoreItems error', error);
    throw toAppError(error);
  }
};

export const deleteStoreItem = async (id: string) => {
  try {
    const { error } = await apiClient.delete(`/store/items/${id}`);
    if (error) {
      throw error;
    }
    logger.info('deleteStoreItem success', { id });
    return;
  } catch (error) {
    logger.error('deleteStoreItem error', error);
    throw toAppError(error);
  }
};
