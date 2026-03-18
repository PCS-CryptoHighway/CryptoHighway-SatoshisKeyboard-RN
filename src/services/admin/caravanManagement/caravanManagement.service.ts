import { apiClient } from '../../apiClient';
import { toAppError } from '../../../utils/error';
import { createUILogger } from '../../../utils/logger';
import {
  AdminCaravanItem,
  AdminCatalogItem,
  AdminStoreProduct,
  AdminTopUp,
  CreateCaravanItemRequest,
  CreateStoreProductRequest,
  CreateTopUpRequest,
  CursorListParams,
  PaginatedResponse,
  UpdateCaravanItemRequest,
  UpdateStoreProductRequest,
  UpdateTopUpRequest,
} from './caravanManagement.types';

const logger = createUILogger('Service:AdminCaravanManagement');

const normalizeAmount = (value: unknown) => {
  if (value == null) {
    return '';
  }

  return String(value);
};

export const getStoreProducts = async (): Promise<AdminStoreProduct[]> => {
  try {
    const { data, error } = await apiClient.get<AdminStoreProduct[]>(
      '/store-products',
    );
    if (error) {
      throw error;
    }
    logger.info('getStoreProducts success', { count: data.length });
    return data;
  } catch (error) {
    logger.error('getStoreProducts error', error);
    throw toAppError(error);
  }
};

export const getStoreProduct = async (
  id: string,
): Promise<AdminStoreProduct> => {
  try {
    const { data, error } = await apiClient.get<AdminStoreProduct>(
      `/store-products/${id}`,
    );
    if (error) {
      throw error;
    }
    logger.info('getStoreProduct success', { id: data.id });
    return data;
  } catch (error) {
    logger.error('getStoreProduct error', error);
    throw toAppError(error);
  }
};

export const createStoreProduct = async (
  payload: CreateStoreProductRequest,
): Promise<AdminStoreProduct> => {
  try {
    const { data, error } = await apiClient.post<AdminStoreProduct>(
      '/store-products',
      payload,
    );
    if (error) {
      throw error;
    }
    logger.info('createStoreProduct success', { id: data.id });
    return data;
  } catch (error) {
    logger.error('createStoreProduct error', error);
    throw toAppError(error);
  }
};

export const updateStoreProduct = async (
  id: string,
  payload: UpdateStoreProductRequest,
): Promise<AdminStoreProduct> => {
  try {
    const { data, error } = await apiClient.put<AdminStoreProduct>(
      `/store-products/${id}`,
      payload,
    );
    if (error) {
      throw error;
    }
    logger.info('updateStoreProduct success', { id: data.id });
    return data;
  } catch (error) {
    logger.error('updateStoreProduct error', error);
    throw toAppError(error);
  }
};

export const deleteStoreProduct = async (id: string): Promise<void> => {
  try {
    const { error } = await apiClient.delete<void>(`/store-products/${id}`);
    if (error) {
      throw error;
    }
    logger.info('deleteStoreProduct success', { id });
  } catch (error) {
    logger.error('deleteStoreProduct error', error);
    throw toAppError(error);
  }
};

export const getTopUps = async ({
  cursor,
  limit = 20,
  query,
  search,
  sort,
}: CursorListParams): Promise<PaginatedResponse<AdminTopUp>> => {
  try {
    const {
      data,
      error,
      cursor: nextCursor,
      limit: responseLimit,
    } = await apiClient.get<AdminTopUp[]>('/caravan/topups', {
      params: {
        cursor,
        limit,
        ...(query ? { query } : {}),
        ...(search ? { search } : {}),
        ...(sort ? { sort } : {}),
      },
    });
    if (error) {
      throw error;
    }

    const normalized = data.map(item => ({
      ...item,
      amount: normalizeAmount(item.amount),
      defaultPrice:
        item.defaultPrice == null ? undefined : normalizeAmount(item.defaultPrice),
    }));

    logger.info('getTopUps success', { count: normalized.length });
    return {
      data: normalized,
      cursor: nextCursor,
      limit: responseLimit ?? limit,
    };
  } catch (error) {
    logger.error('getTopUps error', error);
    throw toAppError(error);
  }
};

export const getTopUp = async (id: string): Promise<AdminTopUp> => {
  try {
    const { data, error } = await apiClient.get<AdminTopUp>(
      `/caravan/topups/${id}`,
    );
    if (error) {
      throw error;
    }
    const normalized = {
      ...data,
      amount: normalizeAmount(data.amount),
      defaultPrice:
        data.defaultPrice == null ? undefined : normalizeAmount(data.defaultPrice),
    };
    logger.info('getTopUp success', { id: normalized.id });
    return normalized;
  } catch (error) {
    logger.error('getTopUp error', error);
    throw toAppError(error);
  }
};

export const createTopUp = async (
  payload: CreateTopUpRequest,
): Promise<AdminTopUp> => {
  try {
    const { data, error } = await apiClient.post<AdminTopUp>(
      '/caravan/topups',
      payload,
    );
    if (error) {
      throw error;
    }
    const normalized = {
      ...data,
      amount: normalizeAmount(data.amount),
    };
    logger.info('createTopUp success', { id: normalized.id });
    return normalized;
  } catch (error) {
    logger.error('createTopUp error', error);
    throw toAppError(error);
  }
};

export const updateTopUp = async (
  id: string,
  payload: UpdateTopUpRequest,
): Promise<AdminTopUp> => {
  try {
    const { data, error } = await apiClient.put<AdminTopUp>(
      `/caravan/topups/${id}`,
      payload,
    );
    if (error) {
      throw error;
    }
    const normalized = {
      ...data,
      amount: normalizeAmount(data.amount),
    };
    logger.info('updateTopUp success', { id: normalized.id });
    return normalized;
  } catch (error) {
    logger.error('updateTopUp error', error);
    throw toAppError(error);
  }
};

export const deleteTopUp = async (id: string): Promise<void> => {
  try {
    const { error } = await apiClient.delete<void>(`/caravan/topups/${id}`);
    if (error) {
      throw error;
    }
    logger.info('deleteTopUp success', { id });
  } catch (error) {
    logger.error('deleteTopUp error', error);
    throw toAppError(error);
  }
};

export const getCaravanItems = async ({
  cursor,
  limit = 20,
  query,
  search,
  sort,
}: CursorListParams): Promise<PaginatedResponse<AdminCaravanItem>> => {
  try {
    const {
      data,
      error,
      cursor: nextCursor,
      limit: responseLimit,
    } = await apiClient.get<AdminCaravanItem[]>('/caravan/items', {
      params: {
        cursor,
        limit,
        ...(query ? { query } : {}),
        ...(search ? { search } : {}),
        ...(sort ? { sort } : {}),
      },
    });
    if (error) {
      throw error;
    }
    logger.info('getCaravanItems success', { count: data.length });
    return {
      data,
      cursor: nextCursor,
      limit: responseLimit ?? limit,
    };
  } catch (error) {
    logger.error('getCaravanItems error', error);
    throw toAppError(error);
  }
};

export const getCurrentCaravanItems = async ({
  cursor,
  limit = 20,
  sort,
}: CursorListParams): Promise<PaginatedResponse<AdminCaravanItem>> => {
  try {
    const {
      data,
      error,
      cursor: nextCursor,
      limit: responseLimit,
    } = await apiClient.get<AdminCaravanItem[]>('/caravan/items/current', {
      params: {
        cursor,
        limit,
        ...(sort ? { sort } : {}),
      },
    });
    if (error) {
      throw error;
    }
    logger.info('getCurrentCaravanItems success', { count: data.length });
    return {
      data,
      cursor: nextCursor,
      limit: responseLimit ?? limit,
    };
  } catch (error) {
    logger.error('getCurrentCaravanItems error', error);
    throw toAppError(error);
  }
};

export const getCaravanItem = async (
  id: string,
): Promise<AdminCaravanItem> => {
  try {
    const { data, error } = await apiClient.get<AdminCaravanItem>(
      `/caravan/items/${id}`,
    );
    if (error) {
      throw error;
    }
    logger.info('getCaravanItem success', { id: data.id });
    return data;
  } catch (error) {
    logger.error('getCaravanItem error', error);
    throw toAppError(error);
  }
};

export const createCaravanItem = async (
  payload: CreateCaravanItemRequest,
): Promise<AdminCaravanItem> => {
  try {
    const { data, error } = await apiClient.post<AdminCaravanItem>(
      '/caravan/items',
      payload,
    );
    if (error) {
      throw error;
    }
    logger.info('createCaravanItem success', { id: data.id });
    return data;
  } catch (error) {
    logger.error('createCaravanItem error', error);
    throw toAppError(error);
  }
};

export const updateCaravanItem = async (
  id: string,
  payload: UpdateCaravanItemRequest,
): Promise<AdminCaravanItem> => {
  try {
    const { data, error } = await apiClient.put<AdminCaravanItem>(
      `/caravan/items/${id}`,
      payload,
    );
    if (error) {
      throw error;
    }
    logger.info('updateCaravanItem success', { id: data.id });
    return data;
  } catch (error) {
    logger.error('updateCaravanItem error', error);
    throw toAppError(error);
  }
};

export const deleteCaravanItem = async (id: string): Promise<void> => {
  try {
    const { error } = await apiClient.delete<void>(`/caravan/items/${id}`);
    if (error) {
      throw error;
    }
    logger.info('deleteCaravanItem success', { id });
  } catch (error) {
    logger.error('deleteCaravanItem error', error);
    throw toAppError(error);
  }
};

export const getAdminItems = async (): Promise<AdminCatalogItem[]> => {
  try {
    const { data, error } = await apiClient.get<
      AdminCatalogItem[] | { data?: AdminCatalogItem[] }
    >('/items');
    if (error) {
      throw error;
    }

    const normalized = Array.isArray(data)
      ? data
      : Array.isArray(data?.data)
      ? data.data
      : [];

    logger.info('getAdminItems success', { count: normalized.length });
    return normalized;
  } catch (error) {
    logger.error('getAdminItems error', error);
    throw toAppError(error);
  }
};
