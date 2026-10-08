/**
 * Ses + haptik AYARI (A-5) — iOS `SFXManager.sfxEnabled` / `hapticEnabled`
 * (Ayarlar › Feedback › "Sound Effects" · "Haptic Feedback") karşılığı.
 *
 * Anahtarlar iOS'unkiyle AYNI ve CİHAZ kapsamlıdır (iOS `HesapKapsami`: tercih
 * telefona aittir, hesap değişince sıfırlanmaz). Yazılmamışsa AÇIK (iOS
 * `as? Bool ?? true`). İkisi bağımsızdır: ses kapalıyken haptik sürer.
 *
 * Tek okuyucu `fx.ts`: her çağrı ateşleme anında `geriBildirimAyari()`ni okur.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

export const GERI_BILDIRIM_ANAHTARI = { ses: 'sfxEnabled', his: 'hapticEnabled' } as const;

type Kanal = keyof typeof GERI_BILDIRIM_ANAHTARI;

type Durum = {
  ses: boolean;
  his: boolean;
  yuklendi: boolean;
  yukle: () => Promise<void>;
  ayarla: (k: Kanal, v: boolean) => void;
};

/** iOS `object(forKey:) as? Bool ?? true` — yalnız açık "false" kapatır. */
const coz = (v: string | null | undefined): boolean => v !== 'false';

export const useGeriBildirimAyari = create<Durum>((set, get) => ({
  ses: true,
  his: true,
  yuklendi: false,
  yukle: async () => {
    try {
      const [[, ses], [, his]] = await AsyncStorage.multiGet([GERI_BILDIRIM_ANAHTARI.ses, GERI_BILDIRIM_ANAHTARI.his]);
      set({ ses: coz(ses), his: coz(his), yuklendi: true });
    } catch {
      // Okunamadı: iOS'un "hiç yazılmamış" hâli (ikisi de açık).
      set({ yuklendi: true });
    }
  },
  ayarla: (k, v) => {
    if (get()[k] === v) return;
    set({ [k]: v } as Pick<Durum, Kanal>);
    AsyncStorage.setItem(GERI_BILDIRIM_ANAHTARI[k], String(v)).catch(() => undefined);
  },
}));

/** Ateşleme anı okuması. */
export const geriBildirimAyari = (): { ses: boolean; his: boolean } => {
  const s = useGeriBildirimAyari.getState();
  return { ses: s.ses, his: s.his };
};
