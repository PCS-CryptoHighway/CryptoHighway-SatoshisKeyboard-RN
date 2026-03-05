import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { getSignalProPlaceholderCopy } from '../services/signalProContent.service';
import { useSignalProContentStore } from '../stores/signalProContent.store';

export const useSignalProContentModel = () => {
  const { t } = useTranslation();
  const touched = useSignalProContentStore(state => state.touched);
  const touch = useSignalProContentStore(state => state.touch);
  const copy = getSignalProPlaceholderCopy();

  useEffect(() => {
    if (!touched) touch();
  }, [touch, touched]);

  return {
    title: t(copy.titleKey),
    description: t(copy.descriptionKey),
  };
};
