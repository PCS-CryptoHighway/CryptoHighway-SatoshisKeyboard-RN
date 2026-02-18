import { useCallback, useState } from 'react';
import { useAppNavigation } from '../../../../hooks/useAppNavigation';
import { useRegistrationStore } from '../../../../store/registrationStore';

export interface PresetAvatar {
  id: string;
  color: string;
  label: string;
}

export const PRESET_AVATARS: PresetAvatar[] = [
  { id: 'avatar-1', color: '#20FFEA', label: 'A' },
  { id: 'avatar-2', color: '#FF6B6B', label: 'B' },
  { id: 'avatar-3', color: '#FFD93D', label: 'C' },
  { id: 'avatar-4', color: '#6BCB77', label: 'D' },
  { id: 'avatar-5', color: '#4D96FF', label: 'E' },
  { id: 'avatar-6', color: '#C77DFF', label: 'F' },
  { id: 'avatar-7', color: '#FF9F43', label: 'G' },
  { id: 'avatar-8', color: '#00D3F2', label: 'H' },
];

export const useRegAvatar = () => {
  const { navigateTo } = useAppNavigation();
  const setAvatarUrl = useRegistrationStore(state => state.setAvatarUrl);

  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectAvatar = useCallback((id: string) => {
    setSelectedId(id);
  }, []);

  const onSubmit = useCallback((skip = false) => {
    if (!skip && selectedId) {
      setAvatarUrl(selectedId);
    }
    navigateTo('RegFinal');
  }, [selectedId, setAvatarUrl, navigateTo]);

  return { selectedId, selectAvatar, onSubmit };
};
