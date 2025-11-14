import {
  IOrder,
  IOrderCreate,
  IOrderUpdate,
  IPosition,
  IPositionUpdate,
  ITrades,
} from './market.types';
import { ApiClient, apiClient } from '../apiClient';
import { toAppError } from '../../utils/error';
import { API_URL } from '@env';
import { useAuthStore } from '../../store/authStore';
import { getIdToken } from '@react-native-firebase/auth';
import { ListParams } from '../apiClient';

export const createOrder = async (order: IOrderCreate) => {
  try {
    const { data, error } = await apiClient.post<IOrder>('/orders', order);
    if (error) {
      throw error;
    }
    return data;
  } catch (error) {
    console.error('createOrder error', error);
    throw toAppError(error);
  }
};

export const updateOrder = async (id: string, order: IOrderUpdate) => {
  try {
    const { data, error } = await apiClient.put<IOrder>(`/orders/${id}`, order);
    if (error) {
      throw error;
    }
    return data;
  } catch (error) {
    console.error('updateOrder error', error);
    throw toAppError(error);
  }
};

export const closeOrder = async (id: string) => {
  try {
    const { error } = await apiClient.post(`/orders/${id}/close`);
    if (error) {
      throw error;
    }
    console.log('closeOrder success');
    return;
  } catch (error) {
    console.error('closeOrder error', error);
    throw toAppError(error);
  }
};

export const getOrders = async ({ cursor, limit }: ListParams) => {
  try {
    const {
      data,
      error,
      cursor: cursorResponse,
      limit: limitResponse,
    } = await apiClient.get<IOrder[]>('/orders', {
      params: { cursor, limit, query: ['status==PENDING'] },
    });
    if (error) {
      throw error;
    }
    console.log('getOrders -> ', {
      count: data.length,
      cursor: cursorResponse,
      limit: limitResponse,
    });
    return { data, cursor: cursorResponse, limit: limitResponse };
  } catch (error) {
    console.error('getOrders error', error);
    throw toAppError(error);
  }
};

export const getPositions = async ({ cursor, limit }: ListParams) => {
  try {
    const {
      data,
      error,
      cursor: cursorResponse,
      limit: limitResponse,
    } = await apiClient.get<IPosition[]>('/positions', {
      params: { cursor, limit, query: ['status==OPEN'] },
    });
    if (error) {
      throw error;
    }
    console.log('getPositions -> ', {
      count: data.length,
      cursor: cursorResponse,
      limit: limitResponse,
    });
    return { data, cursor: cursorResponse, limit: limitResponse };
  } catch (error) {
    console.error('getPositions error', error);
    throw toAppError(error);
  }
};

export const updatePosition = async (id: string, position: IPositionUpdate) => {
  try {
    const { data, error } = await apiClient.put<IPosition>(
      `/positions/${id}`,
      position,
    );
    if (error) {
      throw error;
    }
    return data;
  } catch (error) {
    console.error('updatePosition error', error);
    throw toAppError(error);
  }
};

export const closePosition = async (id: string) => {
  try {
    const { error } = await apiClient.post(`/positions/${id}/close`);
    if (error) {
      throw error;
    }
    console.log('closePosition success');
    return;
  } catch (error) {
    console.error('closePosition error', error);
    throw toAppError(error);
  }
};

export const getTrades = async ({ cursor, limit }: ListParams) => {
  try {
    const {
      data,
      error,
      cursor: cursorResponse,
      limit: limitResponse,
    } = await apiClient.get<ITrades[]>('/trades', {
      params: { cursor, limit, query: ['status==CLOSED'] },
    });
    if (error) {
      throw error;
    }
    console.log('getTrades -> ', {
      count: data.length,
      cursor: cursorResponse,
      limit: limitResponse,
    });
    return { data, cursor: cursorResponse, limit: limitResponse };
  } catch (error) {
    console.error('getTrades error', error);
    throw toAppError(error);
  }
};
