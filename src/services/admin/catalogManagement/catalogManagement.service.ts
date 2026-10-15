import { apiClient } from '../../apiClient';
import {
  AdminCategory,
  AdminGame,
  AdminItem,
  CreateCategoryRequest,
  CreateGameRequest,
  CreateItemRequest,
  UpdateCategoryRequest,
  UpdateGameRequest,
  UpdateItemRequest,
} from './catalogManagement.types';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 100;

/**
 * KAYNAK DİL (Blok 331; Server 326): Server `GET /games`, `/games/:id` ve `/items` açıklamayı (Item'da adı da)
 * `Accept-Language`a göre TR giydirir. Düzenleme formu yüklediğini `PUT` ile aynen geri yazar → yükleme
 * kaynak dilde (en) olmalı, yoksa TR dilli admin EN kaynak satırın üstüne TR yazar. Liste uçları yalnız
 * gösterir ve uygulama dilinde kalır; forma metin değil yalnız kimlik taşır.
 */
const KAYNAK_DIL = { headers: { 'Accept-Language': 'en' } };

const extractErrorMessage = (fallback: string, error?: { message?: string }) => {
  if (error?.message && error.message.trim()) {
    return error.message;
  }

  return fallback;
};

export const getGames = async () => {
  const response = await apiClient.get<AdminGame[]>('/games', {
    params: { limit: DEFAULT_LIMIT },
  });

  if (response.error) {
    throw new Error(extractErrorMessage('Games could not be loaded.', response.error));
  }

  return response.data ?? [];
};

export const getGame = async (gameId: string) => {
  const response = await apiClient.get<AdminGame>(`/games/${gameId}`, KAYNAK_DIL);

  if (response.error || !response.data) {
    throw new Error(extractErrorMessage('Game details could not be loaded.', response.error));
  }

  return response.data;
};

export const createGame = async (payload: CreateGameRequest) => {
  const response = await apiClient.post<AdminGame>('/games', payload);

  if (response.error || !response.data) {
    throw new Error(extractErrorMessage('Game could not be created.', response.error));
  }

  return response.data;
};

export const updateGame = async (gameId: string, payload: UpdateGameRequest) => {
  const response = await apiClient.put<AdminGame>(`/games/${gameId}`, payload);

  if (response.error || !response.data) {
    throw new Error(extractErrorMessage('Game could not be updated.', response.error));
  }

  return response.data;
};

export const deleteGame = async (gameId: string) => {
  const response = await apiClient.delete<void>(`/games/${gameId}`);

  if (response.error) {
    throw new Error(extractErrorMessage('Game could not be deleted.', response.error));
  }
};

export const getItems = async () => {
  const response = await apiClient.get<AdminItem[]>('/items', {
    params: { page: DEFAULT_PAGE, size: DEFAULT_LIMIT },
  });

  if (response.error) {
    throw new Error(extractErrorMessage('Items could not be loaded.', response.error));
  }

  return response.data ?? [];
};

/** Düzenleme formu yüklemesi: Server'da tekil admin uç yok, liste kaynak dilde (en) okunur (KAYNAK_DIL). */
export const getItem = async (itemId: string) => {
  const response = await apiClient.get<AdminItem[]>('/items', {
    params: { page: DEFAULT_PAGE, size: DEFAULT_LIMIT },
    ...KAYNAK_DIL,
  });

  if (response.error) {
    throw new Error(extractErrorMessage('Item details could not be loaded.', response.error));
  }

  const items = response.data ?? [];
  const item = items.find(entry => entry.id === itemId);

  if (!item) {
    throw new Error('Item details could not be loaded.');
  }

  return item;
};

export const createItem = async (payload: CreateItemRequest) => {
  const response = await apiClient.post<AdminItem>('/items', payload);

  if (response.error || !response.data) {
    throw new Error(extractErrorMessage('Item could not be created.', response.error));
  }

  return response.data;
};

export const updateItem = async (itemId: string, payload: UpdateItemRequest) => {
  const response = await apiClient.put<AdminItem>(`/items/${itemId}`, payload);

  if (response.error || !response.data) {
    throw new Error(extractErrorMessage('Item could not be updated.', response.error));
  }

  return response.data;
};

export const deleteItem = async (itemId: string) => {
  const response = await apiClient.delete<void>(`/items/${itemId}`);

  if (response.error) {
    throw new Error(extractErrorMessage('Item could not be deleted.', response.error));
  }
};

export const getCategories = async () => {
  const response = await apiClient.get<AdminCategory[]>('/categories', {
    params: { page: DEFAULT_PAGE, size: DEFAULT_LIMIT },
  });

  if (response.error) {
    throw new Error(extractErrorMessage('Categories could not be loaded.', response.error));
  }

  return response.data ?? [];
};

export const getCategory = async (categoryId: string) => {
  const response = await apiClient.get<AdminCategory>(`/categories/${categoryId}`);

  if (response.error || !response.data) {
    throw new Error(
      extractErrorMessage('Category details could not be loaded.', response.error),
    );
  }

  return response.data;
};

export const createCategory = async (payload: CreateCategoryRequest) => {
  const response = await apiClient.post<AdminCategory>('/categories', payload);

  if (response.error || !response.data) {
    throw new Error(extractErrorMessage('Category could not be created.', response.error));
  }

  return response.data;
};

export const updateCategory = async (
  categoryId: string,
  payload: UpdateCategoryRequest,
) => {
  const response = await apiClient.put<AdminCategory>(`/categories/${categoryId}`, payload);

  if (response.error || !response.data) {
    throw new Error(extractErrorMessage('Category could not be updated.', response.error));
  }

  return response.data;
};

export const deleteCategory = async (categoryId: string) => {
  const response = await apiClient.delete<void>(`/categories/${categoryId}`);

  if (response.error) {
    throw new Error(extractErrorMessage('Category could not be deleted.', response.error));
  }
};
