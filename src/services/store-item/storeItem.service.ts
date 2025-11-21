import { Params, toQueryParam, toSortParam } from '../apiClient';
import {
  AddStoreItemPayload,
  BidStoreItemPayload,
  IStoreItem,
} from './storeItem.types';
import { apiClient } from '../apiClient';
import { toAppError } from '../../utils/error';

export const getStoreItems = async ({
  cursor,
  limit,
  query,
  search,
  sort,
}: Params) => {
  try {
    const {
      data,
      error,
      cursor: cursorResponse,
      limit: limitResponse,
    } = await apiClient.get<IStoreItem[]>('/store/items', {
      params: {
        cursor,
        limit,
        query: toQueryParam(query),
        search,
        sort: toSortParam(sort),
      },
    });
    if (error) {
      throw error;
    }
    console.log('getStoreItems -> ', {
      count: data?.length,
      cursor: cursorResponse,
      limit: limitResponse,
    });
    return { data, cursor: cursorResponse, limit: limitResponse };
  } catch (error) {
    console.error('getStoreItems error', error);
    throw toAppError(error);
  }
};

export const buyStoreItem = async (id: string) => {
  try {
    const { error } = await apiClient.post(`/store/items/${id}/purchase`);
    if (error) {
      throw error;
    }
    console.log('buyStoreItem success');
    return;
  } catch (error) {
    console.error('buyStoreItem error', error);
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
    console.log('bidStoreItem success');
    return;
  } catch (error) {
    console.error('bidStoreItem error', error);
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
    console.log('addStoreItems success');
    return data;
  } catch (error) {
    console.error('addStoreItems error', error);
    throw toAppError(error);
  }
};

export const deleteStoreItem = async (id: string) => {
  try {
    const { error } = await apiClient.delete(`/store/items/${id}`);
    if (error) {
      throw error;
    }
    console.log('deleteStoreItem success');
    return;
  } catch (error) {
    console.error('deleteStoreItem error', error);
    throw toAppError(error);
  }
};
