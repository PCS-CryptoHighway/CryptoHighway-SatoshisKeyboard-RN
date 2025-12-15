import { useMemo, useState } from 'react';
import { AvatarKind } from '../services/avatar/avatar.types';
import { useAvatar } from './avatar.hook';

export type Category = {
  categoryId: AvatarKind;
  categoryName: string;
};

// ARTIK SADECE URL STRING VAR
export type Avatar = {
  avatarId: string;
  url: string; // image objesi yerine direkt url string
  categoryId: AvatarKind;
};

export type CategoryWithAvatars = {
  category: Category;
  avatars: Avatar[];
};

const CATEGORIES: Category[] = [
  { categoryId: 'AI', categoryName: 'AI' },
  { categoryId: 'HUMAN', categoryName: 'Human' },
  { categoryId: 'ANIMAL', categoryName: 'Animal' },
];

// Backend verisini basit objeye çeviriyoruz
const mapServiceAvatar = (
  kind: AvatarKind,
  data?: { id: string; url: string }[],
): Avatar[] =>
  (data ?? []).map(item => ({
    avatarId: item.id,
    url: item.url, // Direkt string ataması
    categoryId: kind,
  }));

type UseAvatarSelectParams = {
  defaultFilter?: AvatarKind | 'all';
};

export function useAvatarSelect(params?: UseAvatarSelectParams) {
  const [filter, setFilter] = useState<AvatarKind | 'all'>(
    params?.defaultFilter ?? 'all',
  );

  const { data: aiData = [], isLoading: aiLoading } = useAvatar('AI');
  const { data: humanData = [], isLoading: humanLoading } = useAvatar('HUMAN');
  const { data: animalData = [], isLoading: animalLoading } =
    useAvatar('ANIMAL');

  const avatars = useMemo<Avatar[]>(
    () => [
      ...mapServiceAvatar('AI', aiData),
      ...mapServiceAvatar('HUMAN', humanData),
      ...mapServiceAvatar('ANIMAL', animalData),
    ],
    [aiData, humanData, animalData],
  );

  const filteredAvatars = useMemo(
    () =>
      filter === 'all' ? avatars : avatars.filter(a => a.categoryId === filter),
    [avatars, filter],
  );

  const isReady = !aiLoading && !humanLoading && !animalLoading;

  return {
    categories: CATEGORIES,
    avatars,
    filteredAvatars,
    filter,
    setFilter,
    isReady,
  };
}
