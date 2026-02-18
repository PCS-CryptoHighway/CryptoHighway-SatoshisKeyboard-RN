import { useCallback, useMemo, useState } from 'react';
import { useAppNavigation } from '../../../../hooks/useAppNavigation';
import { useRegistrationStore } from '../../../../store/registrationStore';
import { useAvatarSelect, Avatar } from '../../../../hook/useAvatarSelect';
import { AvatarKind } from '../../../../services/avatar/avatar.types';

export const useRegAvatar = () => {
  const { navigateTo } = useAppNavigation();
  const setAvatarUrl = useRegistrationStore(state => state.setAvatarUrl);
  const name = useRegistrationStore(state => state.name);
  const username = useRegistrationStore(state => state.username);

  const { categories, filteredAvatars, filter, setFilter, isReady } = useAvatarSelect({
    defaultFilter: 'AI',
  });

  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedAvatar = useMemo<Avatar | null>(() => {
    if (!selectedId) return null;
    return filteredAvatars?.find(a => a.avatarId === selectedId) ?? null;
  }, [selectedId, filteredAvatars]);

  const selectAvatar = useCallback((avatar: Avatar) => {
    setSelectedId(avatar.avatarId);
  }, []);

  const onFilterChange = useCallback((kind: AvatarKind) => {
    setFilter(kind);
    setSelectedId(null);
  }, [setFilter]);

  const onSubmit = useCallback((skip: boolean) => {
    if (!skip && selectedAvatar) {
      setAvatarUrl(selectedAvatar.url);
    }
    navigateTo('RegFinal');
  }, [selectedAvatar, setAvatarUrl, navigateTo]);

  return {
    name,
    username,
    categories,
    filteredAvatars,
    filter,
    onFilterChange,
    selectedId,
    selectedAvatar,
    selectAvatar,
    isReady,
    onSubmit,
  };
};
