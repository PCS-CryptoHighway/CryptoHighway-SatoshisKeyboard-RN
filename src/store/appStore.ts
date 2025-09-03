// src/store/appStore.ts
import { create } from 'zustand';

type AppState = {
  isReady: boolean; // i18n + auth hazır mı
  setReady: (v: boolean) => void;
  splashFinished: boolean; // video bitti mi
  setSplashFinished: (v: boolean) => void;
};

export const useAppStore = create<AppState>(set => ({
  isReady: false,
  setReady: v => set({ isReady: v }),
  splashFinished: false,
  setSplashFinished: v => set({ splashFinished: v }),
}));
