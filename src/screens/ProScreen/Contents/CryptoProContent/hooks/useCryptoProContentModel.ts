import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { getCryptoProPlaceholderCopy } from '../services/cryptoProContent.service';
import { useCryptoProContentStore } from '../stores/cryptoProContent.store';

export const useCryptoProContentModel = () => {
  const { t } = useTranslation();
  const touched = useCryptoProContentStore(state => state.touched);
  const touch = useCryptoProContentStore(state => state.touch);
  const copy = getCryptoProPlaceholderCopy();

  useEffect(() => {
    if (!touched) touch();
  }, [touch, touched]);

  return {
    title: t(copy.titleKey),
    description: t(copy.descriptionKey),
  };
};
