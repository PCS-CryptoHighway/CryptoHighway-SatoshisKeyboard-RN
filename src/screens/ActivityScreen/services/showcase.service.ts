import { apiClient } from '../../../services/apiClient';

export interface ShowcaseItem {
  id: string;
  itemId: string;
  quantity: number;
  level: number;
  name: string;
  imageUrl: string;
}

export const getShowcase = async () => {
  const { data } = await apiClient.get<ShowcaseItem[]>('/showcase');
  return data;
};

export const updateShowcase = async (items: string[]) => {
  const { data } = await apiClient.post<ShowcaseItem[]>('/showcase', {
    items,
  });
  return data;
};
