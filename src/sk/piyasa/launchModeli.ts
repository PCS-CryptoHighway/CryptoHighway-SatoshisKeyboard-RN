/**
 * TOKEN LAUNCH ekranının modeli (A-25; iOS `SKLaunchModeli`).
 *
 * Akış yalnız GERÇEK lansmanlar (son 90 dk + kendi lansmanların). Kalabalık,
 * sniper botu, panik boşaltması, kader/hype zarı YOK; holders sunucunun
 * saydığı gerçek elde tutan sayısıdır (DERSLER KARAR 29, M3 §9 D5). Rug =
 * gerçek olay etiketi; 6 saat işlemsiz → EXPIRED (sunucu). Para matematiği
 * istemcide yok: bedel, ücret, çanta değeri, kâr/zarar sunucudan.
 */
import { createStore } from 'zustand/vanilla';
import { PiyasaNabzi } from './nabiz';
import { durumHatadan, type PiyasaDurumu } from './durum';
import { hataSinifla, piyasaServisi, type PiyasaHatasi, type PiyasaServisi } from './servis';
import type { LansmanDetayi, LansmanKarti } from './tipler';

/** Sunucu şemasının kümeleri (Server `piyasa.controller.ts` › `lansmanSchema` devBuy/vestPct; alım çipleri iOS'unki). */
export const ALIM_TUTARLARI = [100, 250, 500, 1000] as const;
export const DEV_BUYLAR = [0, 250, 1000, 5000] as const;
export const VEST_PCTLER = [0, 10, 20, 50, 80] as const;

export type LaunchHali = {
  durum: PiyasaDurumu;
  akis: LansmanKarti[];
  pencereMs: number;
  seciliId: string | null;
  detay: LansmanDetayi | null;
  hata: PiyasaHatasi | null;
  yukleniyor: boolean;
  alimTutari: number;
  // Form
  ad: string;
  ticker: string;
  devBuy: number;
  antiSniper: boolean;
  vestPct: number;
  rugOnayi: boolean;
};

export type LaunchEylemleri = {
  yukle: () => Promise<void>;
  sec: (id: string) => void;
  detayOku: () => Promise<void>;
  yenile: () => void;
  yedekTik: () => Promise<void>;
  /** 201 → yeni lansman seçilir; `true` tören içindir. */
  lansmanAc: () => Promise<boolean>;
  al: () => Promise<boolean>;
  /** Çantanın bir oranını satar; dönen sunucunun gerçekleşen tutarı. */
  sat: (oran: number, dev?: boolean) => Promise<number | null>;
  ucretTalepEt: () => Promise<number | null>;
  ayarla: (p: Partial<Pick<LaunchHali, 'alimTutari' | 'ad' | 'ticker' | 'devBuy' | 'antiSniper' | 'vestPct' | 'rugOnayi'>>) => void;
  durdur: () => void;
};

export type LaunchDeposu = ReturnType<typeof launchDeposuKur>;

const BASLANGIC: LaunchHali = {
  durum: 'yukleniyor',
  akis: [],
  pencereMs: 0,
  seciliId: null,
  detay: null,
  hata: null,
  yukleniyor: false,
  alimTutari: 250,
  ad: '',
  ticker: '',
  devBuy: 1000,
  antiSniper: true,
  vestPct: 0,
  rugOnayi: false,
};

/** Ad 2–24 · ticker 2–8 (A–Z0–9; ticker girdide süzülür). */
export const formGecerli = (h: Pick<LaunchHali, 'ad' | 'ticker'>): boolean => {
  const a = h.ad.trim().length;
  return a >= 2 && a <= 24 && h.ticker.length >= 2 && h.ticker.length <= 8;
};

/** Ticker girdisi: büyük harf, yalnız ASCII harf/rakam, en çok 8. */
export const tickerSuz = (s: string): string =>
  s
    .toLocaleUpperCase('en-US')
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 8);

const yakala = async <T>(p: Promise<T>): Promise<T | null> => {
  try {
    return await p;
  } catch {
    return null;
  }
};

export const launchDeposuKur = (servis: PiyasaServisi = piyasaServisi, nabiz = new PiyasaNabzi()) =>
  createStore<LaunchHali & LaunchEylemleri>()((set, get) => {
    const detayOku = async () => {
      const id = get().seciliId;
      if (!id) return;
      const d = await yakala(servis.lansmanDetayi(id));
      if (d && d.id === get().seciliId) set({ detay: d });
    };

    const yenileHemen = async () => {
      const a = await yakala(servis.lansmanAkisi());
      if (a) set({ akis: a.launches });
      await detayOku();
    };

    /** Tek eylem kapısı: meşgulken yeni eylem yok, hata tek satır. */
    const eylem = async <T>(f: () => Promise<T>): Promise<T | null> => {
      if (get().yukleniyor) return null;
      set({ yukleniyor: true });
      try {
        const s = await f();
        set({ hata: null });
        return s;
      } catch (e) {
        set({ hata: hataSinifla(e) });
        return null;
      } finally {
        set({ yukleniyor: false });
      }
    };

    return {
      ...BASLANGIC,

      yukle: async () => {
        try {
          const a = await servis.lansmanAkisi();
          const onceki = get().seciliId;
          const seciliId = onceki && a.launches.some(k => k.id === onceki) ? onceki : a.launches[0]?.id ?? null;
          set({ akis: a.launches, pencereMs: a.windowMs, seciliId, durum: a.launches.length === 0 ? 'bos' : 'hazir' });
          await detayOku();
        } catch (e) {
          set({ durum: durumHatadan(e) });
        }
      },

      sec: (id: string) => {
        if (id === get().seciliId) return;
        set({ seciliId: id, detay: null, rugOnayi: false });
        detayOku();
      },

      detayOku,

      yenile: () => {
        nabiz.iste(async () => {
          const a = await yakala(servis.lansmanAkisi());
          if (a) {
            const { durum } = get();
            if (durum === 'bos' && a.launches.length > 0) set({ akis: a.launches, durum: 'hazir', seciliId: a.launches[0].id });
            else if (durum === 'hazir' && a.launches.length === 0) set({ akis: a.launches, durum: 'bos', seciliId: null });
            else set({ akis: a.launches });
          }
          await detayOku();
        });
      },

      yedekTik: async () => {
        const d = get().durum;
        if (d === 'hazir' || d === 'bos') get().yenile();
        else await get().yukle();
      },

      lansmanAc: async () => {
        const h = get();
        if (!formGecerli(h)) return false;
        const d = await eylem(() =>
          servis.lansmanAc({ ad: h.ad.trim(), ticker: h.ticker, devBuy: h.devBuy, antiSniper: h.antiSniper, vestPct: h.vestPct }),
        );
        if (!d) return false;
        set({ ad: '', ticker: '', seciliId: d.id, detay: d, durum: 'hazir' });
        const a = await yakala(servis.lansmanAkisi());
        if (a) set({ akis: a.launches });
        return true;
      },

      al: async () => {
        const { seciliId, alimTutari } = get();
        if (!seciliId) return false;
        const s = await eylem(() => servis.islem(seciliId, true, alimTutari));
        if (!s) return false;
        await yenileHemen();
        return true;
      },

      sat: async (oran: number, dev = false) => {
        const { seciliId, detay } = get();
        const c = detay?.bag;
        if (!seciliId || !c) return null;
        const miktar = (dev ? c.devAmount : c.amount - c.devAmount) * oran;
        if (!(miktar > 0)) return null;
        const s = await eylem(() => servis.islem(seciliId, false, miktar, dev));
        if (!s) return null;
        set({ rugOnayi: false });
        await yenileHemen();
        return s.quoteUsd;
      },

      ucretTalepEt: async () => {
        const id = get().seciliId;
        if (!id) return null;
        const t = await eylem(() => servis.ucretTalepEt(id));
        if (!t) return null;
        await yenileHemen();
        return t.amountUsd;
      },

      ayarla: p => set(p),

      durdur: () => nabiz.durdur(),
    };
  });

export const seciliKart = (h: LaunchHali): LansmanKarti | null => h.akis.find(k => k.id === h.seciliId) ?? null;
export const benimkiler = (h: LaunchHali): LansmanKarti[] => h.akis.filter(k => k.mine);
