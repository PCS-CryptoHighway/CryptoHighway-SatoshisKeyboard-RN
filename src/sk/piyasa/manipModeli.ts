/**
 * MANIPULATION ekranının modeli (A-25; iOS `SKManipModeli`).
 *
 * Her sayı `sk-piyasa`dan: enstrüman = gerçek oyuncu lansmanı, defter =
 * gerçek limit emirleri, balina = son 30 dk'nın gerçek büyük işlemi (anonim),
 * board = günün gerçekleşen kâr/zararı. İstemcide ÜRETİLEN hiçbir şey yok —
 * balina/itiş akışı, sentetik defter, kalabalık tepkisi, sahte holder YOK
 * (DERSLER KARAR 29; M3-MIMARI-NOTU §9 D4). Defter boşsa boş yazar.
 *
 * Model ekran başına bir depodur (`manipDeposuKur`); servis dışarıdan verilir
 * (test sahte taşıma verir, ürün `piyasaServisi`).
 */
import { createStore } from 'zustand/vanilla';
import { PiyasaNabzi } from './nabiz';
import { tarih } from './bicim';
import { durumHatadan, type PiyasaDurumu } from './durum';
import { hataSinifla, piyasaServisi, type PiyasaHatasi, type PiyasaServisi } from './servis';
import type { Balina, BenimDurumum, Board, Defter, Enstruman, LansmanDetayi, Pozisyon, SeritSatiri } from './tipler';

/** Son 30 sn'deki gerçek büyük işlem alarm sayılır (prototip `ALARM_MS`). */
export const ALARM_SN = 30;
/** 5 dk değişimi bu eşiği aşan pump/dump sahneyi tutuşturur (prototip 0,02). */
export const SAHNE_ESIGI = 0.02;
/** Sunucu `pozisyonSchema` margin kümesi (Server `DEMO.manipulation.margins`). */
export const TEMINATLAR = [100, 500, 1000, 5000] as const;

export type ManipHali = {
  durum: PiyasaDurumu;
  enstrumanlar: Enstruman[];
  seciliId: string | null;
  detay: LansmanDetayi | null;
  defter: Defter | null;
  serit: SeritSatiri[];
  balinalar: Balina[];
  board: Board | null;
  benim: BenimDurumum | null;
  pozisyonlar: Pozisyon[];
  hata: PiyasaHatasi | null;
  yukleniyor: boolean;
  // Bilet
  long: boolean;
  teminat: number;
  // Limit emir
  emirAlis: boolean;
  emirFiyat: string;
  emirAdet: string;
};

export type ManipEylemleri = {
  yukle: () => Promise<void>;
  sec: (id: string) => void;
  seciliyiOku: () => Promise<void>;
  /** ≤ 4 Hz kenetli tazeleme (WS sinyali ya da 5 sn yedek). */
  yenile: () => void;
  /** 5 sn yedek okuma tiki: hazır/boşta yenile, OFFLINE/KAPALI'da baştan dene. */
  yedekTik: () => Promise<void>;
  pozisyonAc: () => Promise<boolean>;
  pozisyonKapat: (pid: string) => Promise<Pozisyon | null>;
  emirVer: () => Promise<boolean>;
  emirIptal: (eid: string) => Promise<void>;
  ayarla: (p: Partial<Pick<ManipHali, 'long' | 'teminat' | 'emirAlis' | 'emirFiyat' | 'emirAdet'>>) => void;
  durdur: () => void;
};

export type ManipDeposu = ReturnType<typeof manipDeposuKur>;

const BASLANGIC: ManipHali = {
  durum: 'yukleniyor',
  enstrumanlar: [],
  seciliId: null,
  detay: null,
  defter: null,
  serit: [],
  balinalar: [],
  board: null,
  benim: null,
  pozisyonlar: [],
  hata: null,
  yukleniyor: false,
  long: true,
  teminat: 500,
  emirAlis: true,
  emirFiyat: '',
  emirAdet: '',
};

const yakala = async <T>(p: Promise<T>): Promise<T | null> => {
  try {
    return await p;
  } catch {
    return null;
  }
};

/** Ondalık girdi: virgül de nokta sayılır (Android sayı klavyesi yerele göre virgül basar). */
export const sayiOku = (s: string): number => {
  const n = Number(s.trim().replace(',', '.'));
  return Number.isFinite(n) ? n : NaN;
};

export const manipDeposuKur = (servis: PiyasaServisi = piyasaServisi, nabiz = new PiyasaNabzi()) =>
  createStore<ManipHali & ManipEylemleri>()((set, get) => {
    const seciliyiOku = async () => {
      const id = get().seciliId;
      if (!id) return;
      const [d, f, t, w, m] = await Promise.all([
        yakala(servis.lansmanDetayi(id)),
        yakala(servis.defter(id)),
        yakala(servis.serit(id)),
        yakala(servis.balinalar(id)),
        yakala(servis.benimDurumum(id)),
      ]);
      // Seçim bu arada değiştiyse eski okuma yazılmaz.
      if (get().seciliId !== id) return;
      set({
        ...(d && d.id === id ? { detay: d } : null),
        ...(f && f.instrument === id ? { defter: f } : null),
        ...(t && t.instrument === id ? { serit: t.rows } : null),
        ...(w && w.instrument === id ? { balinalar: w.whales } : null),
        ...(m && m.instrument === id ? { benim: m } : null),
      });
    };

    const yukleSonrasi = async () => {
      const [b, p, e] = await Promise.all([yakala(servis.board()), yakala(servis.pozisyonlar()), yakala(servis.enstrumanlar())]);
      set({
        board: b,
        pozisyonlar: p?.positions ?? [],
        ...(e ? { enstrumanlar: e.instruments } : null),
      });
      await seciliyiOku();
    };

    const eylem = async <T>(f: () => Promise<T>): Promise<T | null> => {
      if (get().yukleniyor) return null;
      set({ yukleniyor: true });
      try {
        const sonuc = await f();
        set({ hata: null });
        await yukleSonrasi();
        return sonuc;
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
        // İlk hâl `yukleniyor`; OFFLINE/KAPALI yeniden denemede satır titremez.
        try {
          const e = await servis.enstrumanlar();
          const onceki = get().seciliId;
          const seciliId =
            onceki && e.instruments.some(x => x.id === onceki) ? onceki : e.instruments[0]?.id ?? null;
          const [b, p] = await Promise.all([yakala(servis.board()), yakala(servis.pozisyonlar())]);
          set({
            enstrumanlar: e.instruments,
            seciliId,
            board: b,
            pozisyonlar: p?.positions ?? [],
            durum: e.instruments.length === 0 ? 'bos' : 'hazir',
          });
          await seciliyiOku();
        } catch (e) {
          set({ durum: durumHatadan(e) });
        }
      },

      sec: (id: string) => {
        if (id === get().seciliId) return;
        set({ seciliId: id, detay: null, defter: null, serit: [], balinalar: [], benim: null });
        seciliyiOku();
      },

      seciliyiOku,

      yenile: () => {
        nabiz.iste(async () => {
          const e = await yakala(servis.enstrumanlar());
          if (e) {
            const { durum, seciliId } = get();
            const liste = e.instruments;
            if (durum === 'bos' && liste.length > 0) set({ enstrumanlar: liste, durum: 'hazir', seciliId: liste[0].id });
            else if (durum === 'hazir' && liste.length === 0) set({ enstrumanlar: liste, durum: 'bos', seciliId: null });
            else if (seciliId && !liste.some(x => x.id === seciliId)) set({ enstrumanlar: liste, seciliId: liste[0]?.id ?? null });
            else set({ enstrumanlar: liste });
          }
          await seciliyiOku();
        });
      },

      yedekTik: async () => {
        const d = get().durum;
        if (d === 'hazir' || d === 'bos') get().yenile();
        else await get().yukle();
      },

      pozisyonAc: async () => {
        const { seciliId, long, teminat } = get();
        if (!seciliId) return false;
        return (await eylem(() => servis.pozisyonAc(seciliId, long, teminat))) !== null;
      },

      pozisyonKapat: (pid: string) => eylem(() => servis.pozisyonKapat(pid)),

      emirVer: async () => {
        const { seciliId, emirAlis, emirFiyat, emirAdet } = get();
        const f = sayiOku(emirFiyat);
        const a = sayiOku(emirAdet);
        if (!seciliId || !(f > 0) || !(a > 0)) return false;
        const sonuc = await eylem(() => servis.emirVer(seciliId, emirAlis, f, a));
        if (sonuc) set({ emirFiyat: '', emirAdet: '' });
        return sonuc !== null;
      },

      emirIptal: async (eid: string) => {
        await eylem(() => servis.emirIptal(eid));
      },

      ayarla: p => set(p),

      durdur: () => nabiz.durdur(),
    };
  });

// ── Türetilmiş değerler (saf; saat dışarıdan) ───────────────────────────

export const seciliEnstruman = (h: ManipHali): Enstruman | null =>
  h.enstrumanlar.find(e => e.id === h.seciliId) ?? null;

/** Son 30 sn'nin en büyük GERÇEK işlemi (sunucu en büyükten sıralı verir). */
export const alarmBul = (balinalar: Balina[], simdi: number = Date.now()): Balina | null =>
  balinalar.find(b => (tarih(b.at)?.getTime() ?? -Infinity) >= simdi - ALARM_SN * 1000) ?? null;

export const alarmAnahtari = (a: Balina | null): string => (a ? a.at + a.kind : '');

export const pompaliyor = (a: Balina | null, detay: LansmanDetayi | null): boolean =>
  (a?.movePct ?? 0) > 0 && (detay?.change5m ?? 0) > SAHNE_ESIGI;

export const bosaltiyor = (a: Balina | null, detay: LansmanDetayi | null): boolean =>
  (a?.movePct ?? 0) < 0 && (detay?.change5m ?? 0) < -SAHNE_ESIGI;

/** Bilet kapısı konuşur: pozisyon zaten açık ya da token süresi dolmuş. */
export const biletKapaliSebebi = (h: ManipHali, e: Enstruman): PiyasaHatasi | null => {
  if (h.benim?.position) return 'pozisyonAcik';
  if (e.status === 'EXPIRED') return 'lansmanBitti';
  return null;
};
