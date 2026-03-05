import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { getCaravanPlaceholderCopy } from '../services/caravanContent.service';
import { useCaravanContentStore } from '../stores/caravanContent.store';

export const useCaravanContentModel = () => {
  const { t } = useTranslation();
  const visited = useCaravanContentStore(state => state.visited);
  const markVisited = useCaravanContentStore(state => state.markVisited);
  const copy = getCaravanPlaceholderCopy();

  useEffect(() => {
    if (!visited) {
      markVisited();
    }
  }, [markVisited, visited]);

  return {
    title: t(copy.titleKey),
    description: t(copy.descriptionKey),
    visited,
  };
};
