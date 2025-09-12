// src/hooks/useAvatarSelect.ts
import { useMemo, useState } from 'react';
import type { ImageSourcePropType } from 'react-native';
import { QueryClient, useQuery } from '@tanstack/react-query';

// Projedeki gerçek image sabitlerini import et
import { IMAGES } from '../constants/images'; // örn: { aiAvatar: ..., humanAvatar: ..., animalAvatar: ... }

export type Category = {
  categoryId: string;
  categoryName: string;
};

export type Avatar = {
  avatarId: string;
  image: ImageSourcePropType;
  categoryId: string;
};

export type CategoryWithAvatars = {
  category: Category;
  avatars: Avatar[];
};

/** --- MOCK KAYNAK --- */
// 3 kategori, her birinde 9 avatar (aynı görsel)
const MOCK_CATEGORIES: Category[] = [
  { categoryId: 'ai', categoryName: 'AI' },
  { categoryId: 'human', categoryName: 'Human' },
  { categoryId: 'animal', categoryName: 'Animal' },
];

const buildMockAvatars = (): Avatar[] => {
  const make = (categoryId: string, image: ImageSourcePropType): Avatar[] =>
    Array.from({ length: 9 }).map((_, i) => ({
      avatarId: `${categoryId}-${i + 1}`,
      image,
      categoryId,
    }));

  return [
    ...make('ai', IMAGES.ai_avatar),
    ...make('human', IMAGES.human_avatar),
    ...make('animal', IMAGES.animal_avatar),
  ];
};

const MOCK_AVATARS: Avatar[] = buildMockAvatars();

export async function getAvatarCategory(): Promise<Category[]> {
  return Promise.resolve(MOCK_CATEGORIES);
}

export async function getAvatars(): Promise<Avatar[]> {
  return Promise.resolve(MOCK_AVATARS);
}

export async function prefetchAvatarData(queryClient: QueryClient) {
  await Promise.all([
    queryClient.prefetchQuery({
      queryKey: ['avatarCategories'],
      queryFn: getAvatarCategory,
      staleTime: Infinity,
    }),
    queryClient.prefetchQuery({
      queryKey: ['avatars'],
      queryFn: getAvatars,
      staleTime: Infinity,
    }),
  ]);
}

type UseAvatarSelectParams = {
  defaultFilter?: string | 'all';
};

export function useAvatarSelect(params?: UseAvatarSelectParams) {
  const [filter, setFilter] = useState<string | 'all'>(
    params?.defaultFilter ?? 'all',
  );

  const { data: categories = MOCK_CATEGORIES } = useQuery({
    queryKey: ['avatarCategories'],
    queryFn: getAvatarCategory,
    initialData: MOCK_CATEGORIES,
    staleTime: Infinity,
  });

  const { data: avatars = MOCK_AVATARS } = useQuery({
    queryKey: ['avatars'],
    queryFn: getAvatars,
    initialData: MOCK_AVATARS,
    staleTime: Infinity,
  });

  const filteredAvatars = useMemo(
    () =>
      filter === 'all' ? avatars : avatars.filter(a => a.categoryId === filter),
    [avatars, filter],
  );

  const categoryWithAvatars: CategoryWithAvatars[] = useMemo(
    () =>
      categories.map(cat => ({
        category: cat,
        avatars: avatars.filter(a => a.categoryId === cat.categoryId),
      })),
    [categories, avatars],
  );

  return {
    // data
    categories,
    avatars,
    filteredAvatars,
    categoryWithAvatars,
    filter,
    setFilter,
    isReady: true,
  };
}
