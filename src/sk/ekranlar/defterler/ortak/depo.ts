/**
 * Defter okumasının durum tutucusu (A-17) — iOS `*ViewModel.shared` kalıbı:
 * `okuma` · `yukleniyor` · `hataMesaji` · `okuIfStale()` (60 sn penceresi,
 * kardeş defterlerle aynı kapı).
 *
 * HESAP SUNUCUNUN: depo okunanı DEĞİŞTİRMEDEN tutar. Okuma düşerse eski veri
 * silinmez ama hata AYRICA söylenir — "boş" ile "okuyamadım" aynı şekle
 * sahip olamaz.
 */
import { create, type StoreApi, type UseBoundStore } from 'zustand';
import type { Okuma } from './okuma';

/** iOS `okuIfStale`: 60 sn. */
export const BAYAT_PENCERESI_MS = 60_000;

export type DefterDurumu<T> = {
  veri?: T;
  hata?: string;
  yukleniyor: boolean;
  sonOkuma?: number;
  oku: () => Promise<void>;
  okuIfStale: () => void;
  /** Test ve hesap değişimi için: durumu ilk hâline döndürür. */
  sifirla: () => void;
};

export const defterDeposu = <T>(
  okuyucu: () => Promise<Okuma<T>>,
  saat: () => number = Date.now,
): UseBoundStore<StoreApi<DefterDurumu<T>>> =>
  create<DefterDurumu<T>>((set, get) => ({
    yukleniyor: false,
    oku: async () => {
      set({ yukleniyor: true, hata: undefined, sonOkuma: saat() });
      const sonuc = await okuyucu();
      if (sonuc.hata !== undefined) set({ yukleniyor: false, hata: sonuc.hata });
      else set({ yukleniyor: false, veri: sonuc.veri, hata: undefined });
    },
    okuIfStale: () => {
      const s = get().sonOkuma;
      if (s !== undefined && saat() - s < BAYAT_PENCERESI_MS) return;
      get().oku();
    },
    sifirla: () => set({ veri: undefined, hata: undefined, yukleniyor: false, sonOkuma: undefined }),
  }));
