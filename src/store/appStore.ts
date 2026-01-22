// src/store/appStore.ts
import { create } from 'zustand';

type AppState = {
  isReady: boolean; // i18n + auth hazır mı
  setReady: (v: boolean) => void;
  splashFinished: boolean; // video bitti mi
  setSplashFinished: (v: boolean) => void;
  requiresUpdate: boolean; // uygulama güncelleme gerektiriyor mu
  setRequiresUpdate: (v: boolean) => void;
  appInfo: {
    minVersion: string;
    currentVersion: string;
  } | null;
  setAppInfo: (
    info: {
      minVersion: string;
      currentVersion: string;
    } | null,
  ) => void;
  isAdminMode: boolean;
  setAdminMode: (v: boolean) => void;
};

export const useAppStore = create<AppState>(set => ({
  isReady: false,
  setReady: v => set({ isReady: v }),
  splashFinished: false,
  setSplashFinished: v => set({ splashFinished: v }),
  requiresUpdate: false,
  setRequiresUpdate: v => set({ requiresUpdate: v }),
  appInfo: null,
  setAppInfo: info => set({ appInfo: info }),
  isAdminMode: false,
  setAdminMode: v => set({ isAdminMode: v }),
}));
