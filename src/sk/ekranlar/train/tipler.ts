/**
 * TRAIN uç sözleşmesi (Blok 519) — iOS `SKTrainModelleri.swift` + Server
 * `features/sk-train/train.schema.ts` §2. Alan adları ve nullability birebir.
 *
 * İstemci HESAP YAPMAZ: ücret, net, karne, kilit — hepsi bu alanlardan okunur.
 * P1X tamsayıdır (100 P1X = $1; ekranda VIRTUAL $). Kalıba özgü alanlar
 * (`karar` · `sonuc` · `gorunurDurum` · `karne` · `kural`) Server'da
 * `z.record(z.unknown())` → burada `HamNesne`; şeklini kalıp görünümü okur.
 *
 * Çözücüler (`*Coz`) yalnız kabuğun dayandığı alanları sınar; şekle uymayan
 * cevap `null` → servis `ulasilamadi` (OFFLINE) — iOS'ta da çözülemeyen cevap
 * `SKTrainHatasi.sinifla` varsayılanı `.ulasilamadi`dır (ayrı "sözleşme" hâli yok).
 */

import {
  DERS_TURLERI, OYUNCU_DERS_DURUMLARI, SEFER_DURUMLARI, TRAIN_KALIPLARI, TUR_DURUMLARI,
  type DersDetayDto, type DersKartiDto, type Hosgorulu, type SeferDto, type TurDto,
} from './sozlesme/sunucu';

export type HamNesne = Record<string, unknown>;

export { TRAIN_KALIPLARI };

/**
 * Hoşgörülü sayım (iOS I-P09c `SKHosgoruluSayim`): Server bu build'in tanımadığı yeni ham değer
 * gönderirse DTO düşmez (ders listesi OFFLINE olmaz); o alan soluk «—» çizilir, kalıp oynanmaz.
 * Tanım üretilmiş sözleşmede (`sozlesme/sunucu.ts`), tek ev.
 */
export type { Hosgorulu };

export type TrainKalip = (typeof TRAIN_KALIPLARI)[number];
export type DersKalibi = Hosgorulu<TrainKalip>;

export type DersTuru = Hosgorulu<(typeof DERS_TURLERI)[number]>;
export type OyuncuDurumu = Hosgorulu<(typeof OYUNCU_DERS_DURUMLARI)[number]>;
export type TurDurumu = Hosgorulu<(typeof TUR_DURUMLARI)[number]>;
export type SeferDurumu = Hosgorulu<(typeof SEFER_DURUMLARI)[number]>;
export type SinyalYonu = 'LONG' | 'SHORT';

export type Odul = { gold: number | null; rozetId: string | null; sezon: number | null };
export type Sure = { aralik: string; tur: number };

export type DersKarti = {
  id: string;
  baslik: string;
  vaat: string;
  kalip: DersKalibi;
  tur: DersTuru;
  yol: string | null;
  sure: Sure | null;
  kaynakIzleri: string[];
  oyuncuDurumu: OyuncuDurumu;
  kosul: string | null;
  /**
   * Blok 532 (Server `sunucuAcarMi`, kalıp kaydından): turu SUNUCU açar (P02 sinyal · P03 kırılım · P05 işaret) → süren tur
   * yokken de ritim sürer. İstemci kalıp adından TÜRETMEZ (iOS `SKKalipKaydi.sunucuAcar(kart)`).
   */
  sunucuAcar: boolean;
};

export type DersDetay = DersKarti & {
  nasilCalisir: string[];
  sabitler: Record<string, { deger: unknown; kaynakIzi: string }>;
  /**
   * R-D: öğretmen cümlesinin şablonları (dilli, `Accept-Language`); karne `{{ad}}` yerine değeri koyar. Çözücü denetlemez
   * (yoksa cümle çizilmez) → isteğe bağlı; tip üretilmiş sözleşmeden.
   */
  sonucCumleleri?: DersDetayDto['sonucCumleleri'];
};

export type Dolum = { zaman: string; fiyat: string; adet: string; yon: 'BUY' | 'SELL'; ucretP1x: number; kaynak: string };

export type Tur = {
  id: string;
  sira: number;
  kalip: DersKalibi;
  durum: TurDurumu;
  sembol: string;
  aralik: string;
  acilisMumMs: number | null;
  kapanisMumMs: number | null;
  karar: HamNesne;
  sonuc: HamNesne | null;
  netP1x: number | null;
  ucretP1x: number;
  oyuncuKarari: boolean;
  kararAni: string | null;
  kapatan: 'OYUNCU' | 'SUNUCU' | null;
  sinyalId: string | null;
  olusturuldu: string;
  kapandi: string | null;
  dolumlar: Dolum[];
  gorunurDurum: HamNesne | null;
  /** Server `OdulDtoSemasi.optional()`: KARAR 4 satırı yoksa alan HİÇ gelmez (null değil). */
  odul?: Odul;
};

export type Sefer = {
  id: string;
  dersId: string;
  durum: SeferDurumu;
  baslangicP1x: number;
  bakiyeP1x: number;
  hedefTur: number | null;
  bitenTur: number;
  acildi: string;
  bitti: string | null;
  turlar: Tur[];
  karne: HamNesne | null;
  /** R-D: sefer sürerken sunucunun ara karnesi (bitince `karne`); karne `karne ?? araKarne` okur. Tip üretilmiş sözleşmeden. */
  araKarne?: SeferDto['araKarne'];
  /** R-3: P03 izleme satırları (Server 542 · KARAR 146); `null` = OFFLINE, alan yoksa P03 dışı. Tip üretilmiş sözleşmeden. */
  p03Izleme?: SeferDto['p03Izleme'];
  siradakiTur: string | null;
  /** R-2 (P05): sunucunun ölçer satırları, HAM — her satır `tipler/tp-sl-tur › izlemeOku` ile sınanır (null = OFFLINE). */
  p05Olcer?: unknown;
  /** Server `OdulDtoSemasi.optional()`: KARAR 4 satırı yoksa alan HİÇ gelmez (null değil). */
  odul?: Odul;
};

export type P02Onizleme = {
  riskYuzde: number;
  riskP1x: number;
  sl: number;
  tp: number;
  adet: number;
  stopNetP1x: number;
  hedefNetP1x: number;
  stopUcretP1x: number;
  kaldiracKati: number;
};

export type KisiselSure = { olcum: number; ortalamaMs: number; medyanMs: number };

export type AcikSinyal = {
  tur: Tur;
  sinyal: {
    id: string;
    dersId: string;
    sembol: string;
    aralik: string;
    mumMs: number;
    yon: SinyalYonu;
    pencereBitis: string;
    kural: HamNesne;
    olusturuldu: string;
  };
  kisiselBitis: string;
  kalanMs: number;
  kesme: string;
  bakiyeP1x: number;
  canli: { fiyat: number; zaman: string } | null;
  onizleme: P02Onizleme[] | null;
  risk: { min: number; max: number; adim: number; cipler: number[]; son: number } | null;
  kesmeSecenekleri: { kesme: string; carpan: number; dakika: number }[];
  olcum: { n: number; gereken: number | null };
  kisiselSure: KisiselSure | null;
};

export type Yol = {
  id: string;
  ad: string;
  sira: number;
  dersler: { id: string; oyuncuDurumu: OyuncuDurumu }[];
  kapanis: string;
  biten: number;
  yayindaki: number;
  kilitli: boolean;
  kosul: string | null;
  rozet: { id: string; kazanildi: boolean } | null;
};

export type Ustalik = { acik: boolean; kosul: string | null; yayindakiDers: number };

export type TrainHome = {
  bugununDersi: DersKarti | null;
  yollar: Yol[];
  sayaclar: { bitenDers: number; karneOrtalamasi: number | null; dailyStreak: number };
  ustalik: Ustalik;
  nabiz: { bekleyenKarne: number; acikSinyal: number };
};

export type YollarCevabi = { yollar: Yol[]; ustalik: Ustalik };

// ── Alan adı çivisi (R-P, TRAIN-ESLIK K6) ─────────────────────────────────
// Kabuğun tiplerindeki her alan adı Server şemasında VAR olmalı (üretilmiş `sozlesme/sunucu.ts`): Server bir alanı
// yeniden adlandırırsa tsc burada kırılır, ekran sessizce «—» çizmez (K6 kanıtı: bileşen `start time`, DB `start date`).
type FazlaAlan<Bizim, Server> = Exclude<keyof Bizim, keyof Server>;
type Yok<T extends never> = T;
export type AlanCivisi = [
  Yok<FazlaAlan<DersKarti, DersKartiDto>>,
  Yok<FazlaAlan<DersDetay, DersDetayDto>>,
  Yok<FazlaAlan<Tur, TurDto>>,
  Yok<FazlaAlan<Sefer, SeferDto>>,
];

// ── Çözücüler ──────────────────────────────────────────────────────────────

const nesne = (v: unknown): v is HamNesne => typeof v === 'object' && v !== null && !Array.isArray(v);
const metin = (v: unknown): v is string => typeof v === 'string';
const sayi = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const dizi = (v: unknown): v is unknown[] => Array.isArray(v);
const yaDaNull = <T>(v: unknown, f: (x: unknown) => x is T) => v === null || f(v);

const KALIP = new Set<string>(TRAIN_KALIPLARI);
/** Server'ın listesindeki kalıp mı; `false` = bu build'in tanımadığı kalıp. */
export const trainKalipMi = (k: string): k is TrainKalip => KALIP.has(k);

const kartMi = (v: unknown): v is DersKarti =>
  nesne(v) && metin(v.id) && metin(v.baslik) && metin(v.vaat) && metin(v.kalip) &&
  metin(v.tur) && metin(v.oyuncuDurumu) &&
  yaDaNull(v.sure, (s): s is Sure => nesne(s) && metin(s.aralik) && sayi(s.tur)) &&
  yaDaNull(v.kosul, metin) && dizi(v.kaynakIzleri) && typeof v.sunucuAcar === 'boolean';

const turMu = (v: unknown): v is Tur =>
  nesne(v) && metin(v.id) && sayi(v.sira) && metin(v.kalip) && metin(v.durum) &&
  metin(v.sembol) && metin(v.aralik) && nesne(v.karar) && yaDaNull(v.netP1x, sayi) && sayi(v.ucretP1x) &&
  dizi(v.dolumlar) && metin(v.olusturuldu);

const seferMi = (v: unknown): v is Sefer =>
  nesne(v) && metin(v.id) && metin(v.dersId) && metin(v.durum) && sayi(v.baslangicP1x) &&
  sayi(v.bakiyeP1x) && yaDaNull(v.hedefTur, sayi) && sayi(v.bitenTur) && dizi(v.turlar) && v.turlar.every(turMu) &&
  yaDaNull(v.siradakiTur, metin);

const yolMu = (v: unknown): v is Yol =>
  nesne(v) && metin(v.id) && metin(v.ad) && sayi(v.sira) && sayi(v.biten) && sayi(v.yayindaki) &&
  typeof v.kilitli === 'boolean' && yaDaNull(v.kosul, metin);

const ustalikMi = (v: unknown): v is Ustalik =>
  nesne(v) && typeof v.acik === 'boolean' && yaDaNull(v.kosul, metin) && sayi(v.yayindakiDers);

export const homeCoz = (v: unknown): TrainHome | null => {
  if (!nesne(v) || !yaDaNull(v.bugununDersi, kartMi) || !dizi(v.yollar) || !v.yollar.every(yolMu)) return null;
  const s = v.sayaclar;
  if (!nesne(s) || !sayi(s.bitenDers) || !yaDaNull(s.karneOrtalamasi, sayi) || !sayi(s.dailyStreak)) return null;
  if (!ustalikMi(v.ustalik) || !nesne(v.nabiz)) return null;
  return v as unknown as TrainHome;
};

export const derslerCoz = (v: unknown): DersKarti[] | null => (dizi(v) && v.every(kartMi) ? v : null);

export const dersCoz = (v: unknown): DersDetay | null =>
  kartMi(v) && dizi((v as HamNesne).nasilCalisir) && nesne((v as HamNesne).sabitler) ? (v as DersDetay) : null;

export const seferCoz = (v: unknown): Sefer | null => (seferMi(v) ? v : null);

export const turCoz = (v: unknown): Tur | null => (turMu(v) ? v : null);

export const yollarCoz = (v: unknown): YollarCevabi | null =>
  nesne(v) && dizi(v.yollar) && v.yollar.every(yolMu) && ustalikMi(v.ustalik) ? (v as unknown as YollarCevabi) : null;

export const sinyallerCoz = (v: unknown): AcikSinyal[] | null =>
  dizi(v) &&
  v.every(
    s =>
      nesne(s) && turMu(s.tur) && nesne(s.sinyal) && metin(s.sinyal.dersId) && (s.sinyal.yon === 'LONG' || s.sinyal.yon === 'SHORT') &&
      sayi(s.kalanMs) && metin(s.kesme) && yaDaNull(s.onizleme, dizi) && dizi(s.kesmeSecenekleri) && nesne(s.olcum),
  )
    ? (v as AcikSinyal[])
    : null;

/** Tur bitti mi (Server `TERMINAL_TUR_DURUMLARI`). */
export const turBittiMi = (d: TurDurumu): boolean => d !== 'ACIK' && d !== 'BEKLIYOR';
