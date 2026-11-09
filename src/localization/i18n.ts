import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as RNLocalize from 'react-native-localize';

import en from './locales/en.json';
import tr from './locales/tr.json';
import { useSyncExternalStore } from 'react';

const resources = {
  en: { translation: en },
  tr: { translation: tr },
};

export const supportedLanguages = ['en', 'tr'] as const;
export type Languages = (typeof supportedLanguages)[number];

const STORAGE_KEY = 'app.lang';

function detectDeviceLanguage(fallback: Languages = 'en'): Languages {
  const locales = RNLocalize.getLocales();
  if (locales.length > 0) {
    const deviceLang = locales[0].languageCode as Languages;
    if (supportedLanguages.includes(deviceLang)) {
      return deviceLang;
    }
  }
  return fallback;
}

export async function initializeI18Next() {
  let lng: Languages = 'en'; // default

  // Önce storage, yoksa cihaz dili, o da yoksa en (hem dev hem prod için aynı mantık)
  try {
    const saved = await AsyncStorage.getItem(STORAGE_KEY);
    if (saved && supportedLanguages.includes(saved as Languages)) {
      lng = saved as Languages;
    } else {
      lng = detectDeviceLanguage('en');
    }
  } catch (e) {
    lng = detectDeviceLanguage('en');
  }

  await i18n.use(initReactI18next).init({
    debug: __DEV__,
    resources,
    lng,
    fallbackLng: 'en',
    compatibilityJSON: 'v4',
    interpolation: {
      escapeValue: false,
    },
  });

  return i18n;
}

export async function setLanguage(lng: Languages) {
  await i18n.changeLanguage(lng);
  await AsyncStorage.setItem(STORAGE_KEY, lng);
}

/**
 * Seçili dile abonelik. Etiketler (`kurEtiketi`, `skT`, `seciliParaDili`) dili çizim
 * anında bir kez okur; abonesiz ekran eski dilde kalırdı (X76 R4). Kök bu değerle
 * `key` alır: ekranlar yeniden çizilir, gezinme durumu NavigationContainer'da kalır.
 */
export const useSeciliDil = (): string =>
  useSyncExternalStore(
    degisti => {
      i18n.on('languageChanged', degisti);
      return () => i18n.off('languageChanged', degisti);
    },
    () => i18n.language ?? 'en',
  );

export default i18n;
