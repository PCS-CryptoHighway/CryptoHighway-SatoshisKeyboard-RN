/**
 * Bayraklar + kabuk kapısı (A-3 · plan B4).
 *
 * İki soru, tek depo:
 *   1. **Bu bayrak açık mı?** — `useFlag(key)`. Kaynak sırası: kullanıcıya
 *      değerlendirilmiş set (`/config/flags`, rollout + allowUserIds) →
 *      dünya seti (`/sk/bootstrap › globalFlags`, girişten ÖNCE de okunur) →
 *      bilinmiyorsa **KAPALI**. iOS `RemoteConfigManager.isEnabled` ile aynı
 *      güvenli taraf: *"bilinmeyen/gelmemiş flag = KAPALI"*.
 *   2. **Hangi kabuk açık?** — `kabuk`: `'classic' | 'sk'`.
 *
 * ═══ KABUK KAPISININ ADI YENİ DEĞİL ═══════════════════════════════════════
 * Mimari not `SK_ENABLED` adını anar ama o ad hiçbir yerde yok (iOS, Server,
 * web: grep 0, 2026-09-28). iOS'un kabuk kapısı bir sunucu bayrağı değil,
 * kalıcı bir SEÇİMDİR: `IOS/CryptoHighway/SK/Kabuk/SKKabukDurumu.swift ›
 * KabukModu` — anahtar `sk_kabuk`, değerler `classic | sk`, varsayılan
 * `classic`. Buradaki kapı onun birebir karşılığıdır; yeni ad açılmadı.
 *
 * ⚠ KAPALI DOĞAR: varsayılan `classic` = bugünkü RN kabuğu (1.3 akışı).
 *   `sk`ye geçişin bugün oyuncuya açık bir yolu YOK; anahtarın üç yeri
 *   (Ayarlar › Mode · ilk açılış kartı · çekmece tepesi) A-10'la gelir.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import {
  getBootstrap,
  getUserFlags,
  SkBootstrap,
} from '../services/sk/sk.service';

export type KabukModu = 'classic' | 'sk';

/** iOS `KabukModu.anahtar` ile aynı ad. */
export const KABUK_ANAHTARI = 'sk_kabuk';
/** iOS `RemoteConfigManager.cacheKey` ile aynı ad. */
export const BAYRAK_ONBELLEK_ANAHTARI = 'remoteConfig.flags.v1';

/** Android'de Apple ile giriş — Firebase Services ID gelince açılır. */
export const APPLE_OAUTH_BAYRAGI = 'SK_APPLE_OAUTH_ENABLED';

type FlagsState = {
  /** `/config/flags`; `undefined` = henüz okunmadı. */
  userFlags: Record<string, boolean> | undefined;
  /** `/sk/bootstrap › globalFlags`; `undefined` = okunamadı. */
  globalFlags: Record<string, boolean> | undefined;
  bootstrap: SkBootstrap | undefined;
  kabuk: KabukModu;

  bootstrapYukle: () => Promise<void>;
  kullaniciBayraklariYukle: () => Promise<void>;
  kullaniciBayraklariniUnut: () => void;
  kabukYukle: () => Promise<void>;
  kabukSec: (mod: KabukModu) => Promise<void>;
};

export const bayrakAcikMi = (
  s: Pick<FlagsState, 'userFlags' | 'globalFlags'>,
  key: string,
): boolean => s.userFlags?.[key] ?? s.globalFlags?.[key] ?? false;

const kabukMu = (v: unknown): v is KabukModu => v === 'classic' || v === 'sk';

export const useFlagsStore = create<FlagsState>((set, get) => ({
  userFlags: undefined,
  globalFlags: undefined,
  bootstrap: undefined,
  kabuk: 'classic',

  bootstrapYukle: async () => {
    const b = await getBootstrap();
    // Okunamadıysa ESKİ değer silinmez: son bilinen dünya seti geçerli kalır.
    if (b) set({ bootstrap: b, globalFlags: b.globalFlags ?? {} });
  },

  kullaniciBayraklariYukle: async () => {
    if (get().userFlags === undefined) {
      // İlk kare: son bilinen set (iOS: soğuk açılışta network beklenmez).
      try {
        const ham = await AsyncStorage.getItem(BAYRAK_ONBELLEK_ANAHTARI);
        const onbellek = ham ? JSON.parse(ham) : undefined;
        if (onbellek && typeof onbellek === 'object' && get().userFlags === undefined) {
          set({ userFlags: onbellek });
        }
      } catch {}
    }
    const taze = await getUserFlags();
    if (!taze) return; // sessiz düş: önbellek geçerli kalır (iOS ile aynı)
    set({ userFlags: taze });
    try {
      await AsyncStorage.setItem(BAYRAK_ONBELLEK_ANAHTARI, JSON.stringify(taze));
    } catch {}
  },

  /** Çıkışta: bir hesabın allowlist'i ötekine taşınmaz. */
  kullaniciBayraklariniUnut: () => {
    set({ userFlags: undefined });
    AsyncStorage.removeItem(BAYRAK_ONBELLEK_ANAHTARI).catch(() => {});
  },

  kabukYukle: async () => {
    try {
      const kayit = await AsyncStorage.getItem(KABUK_ANAHTARI);
      if (kabukMu(kayit)) set({ kabuk: kayit });
    } catch {}
  },

  kabukSec: async mod => {
    if (get().kabuk === mod) return;
    set({ kabuk: mod });
    try {
      await AsyncStorage.setItem(KABUK_ANAHTARI, mod);
    } catch {}
  },
}));

/** Bayrak açık mı — bilinmiyorsa KAPALI. */
export const useFlag = (key: string): boolean =>
  useFlagsStore(s => bayrakAcikMi(s, key));
