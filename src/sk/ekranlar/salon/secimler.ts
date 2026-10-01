/**
 * Cihazda kalan iki SEÇİM (A-21) — iOS `@AppStorage` / `UserDefaults` karşılığı,
 * aynı anahtar adlarıyla AsyncStorage'da:
 *
 *   · duruş   `fightArenaStance`  (iOS `FightStance.storageKey`) — salt kozmetik
 *   · kuşanma `identityWornChoice` · `identityWornOpenLines` · `identityAmbienceLine`
 *             · `identityWornAuto` (iOS `IdentityAppearanceSlot`)
 *
 * Kural iOS'unki: kilitli duruş/hat kuşanılamaz (sahiplik sunucudan gelen
 * eşya listesinden); yürürlükteki hat = açık seçim ya da otomatik hat.
 * Okunamayan depo varsayılana düşer (RONIN · kuşanılmamış) — B0 normdur.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { DURUS_ANAHTARI, durusAcikMi, durusMu, type Durus } from './dovus';
import {
  KUSANMA_ANAHTARLARI as A,
  hatDurumu,
  hatMi,
  tumHatDurumlari,
  yururlugeCozumle,
  type KimlikHatti,
} from './kimlik';
import type { SalonEsyasi } from './tipler';

const yaz = (anahtar: string, deger: string | null) => {
  (deger === null ? AsyncStorage.removeItem(anahtar) : AsyncStorage.setItem(anahtar, deger)).catch(() => {});
};

type Secimler = {
  yuklendi: boolean;
  durus: Durus;
  /** Oyuncunun açık seçimi ('' = seçim yok). */
  secim: string;
  otomatik: string | null;
  acikHatlar: Set<string>;
  /** Yürürlükteki hat — odanın aksanı. */
  yururluk: KimlikHatti | null;

  yukle: () => Promise<void>;
  durusSec: (d: Durus, esyalar: readonly SalonEsyasi[]) => boolean;
  /** iOS `kalibiTazele`: açık hatları eşyalardan yeniden hesaplar, yürürlüğü çözer. */
  kalibiTazele: (esyalar: readonly SalonEsyasi[]) => void;
  /** iOS `IdentityAppearanceSlot.sec` — `null` = bırak. Kilitli hat reddedilir. */
  hatSec: (hat: KimlikHatti | null, esyalar: readonly SalonEsyasi[]) => boolean;
};

export const useSecimler = create<Secimler>((set, get) => ({
  yuklendi: false,
  durus: 'ronin',
  secim: '',
  otomatik: null,
  acikHatlar: new Set(),
  yururluk: null,

  yukle: async () => {
    try {
      const ciftler = await AsyncStorage.multiGet([DURUS_ANAHTARI, A.secim, A.acikHatlar, A.yururluk, A.otomatik]);
      const d = Object.fromEntries(ciftler) as Record<string, string | null>;
      const acik = new Set((d[A.acikHatlar] ?? '').split(',').filter(Boolean));
      const yururluk = d[A.yururluk];
      set({
        yuklendi: true,
        durus: durusMu(d[DURUS_ANAHTARI]) ? (d[DURUS_ANAHTARI] as Durus) : 'ronin',
        secim: d[A.secim] ?? '',
        otomatik: d[A.otomatik] || null,
        acikHatlar: acik,
        yururluk: hatMi(yururluk) ? yururluk : null,
      });
    } catch {
      set({ yuklendi: true });
    }
  },

  durusSec: (d, esyalar) => {
    if (!durusAcikMi(d, esyalar)) return false;
    set({ durus: d });
    yaz(DURUS_ANAHTARI, d);
    return true;
  },

  kalibiTazele: esyalar => {
    const acik = new Set(tumHatDurumlari(esyalar).filter(h => h.acikMi).map(h => h.hat));
    const { secim, otomatik, yururluk } = get();
    const yeni = yururlugeCozumle(secim, otomatik, acik);
    yaz(A.acikHatlar, [...acik].sort().join(','));
    if (yeni !== yururluk) yaz(A.yururluk, yeni);
    set({ acikHatlar: acik, yururluk: yeni });
  },

  hatSec: (hat, esyalar) => {
    if (hat && !hatDurumu(hat, esyalar).acikMi) return false;
    set({ secim: hat ?? '' });
    yaz(A.secim, hat ?? '');
    get().kalibiTazele(esyalar);
    return true;
  },
}));
