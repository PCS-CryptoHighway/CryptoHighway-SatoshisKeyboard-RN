import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { getCaravanProPlaceholderCopy } from '../services/caravanProContent.service';
import { useCaravanProContentStore } from '../stores/caravanProContent.store';

export const useCaravanProContentModel = () => {
  const { t } = useTranslation();
  const touched = useCaravanProContentStore(state => state.touched);
  const touch = useCaravanProContentStore(state => state.touch);
  const copy = getCaravanProPlaceholderCopy();

  useEffect(() => {
    if (!touched) touch();
  }, [touch, touched]);

  return {
    title: t(copy.titleKey),
    description: t(copy.descriptionKey),
  };
};
