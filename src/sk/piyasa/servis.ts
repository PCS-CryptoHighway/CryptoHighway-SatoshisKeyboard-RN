/**
 * `sk-piyasa` köprüsü — Manipulation + Token Launch (A-25; iOS `SKPiyasaServisi`).
 *
 * İki ekran TEK servisten okur: enstrüman = gerçek oyuncu lansmanı, defter =
 * gerçek limit emirleri, fiyat = eğri. İstemcide para matematiği YOK.
 *
 * ═══ SÖZLEŞME (Server `sk` `features/sk-piyasa/piyasa.route.ts`, birebir) ═══
 *   GET  /sk/launch/feed · POST /sk/launch · GET /sk/launch/:id
 *   POST /sk/launch/:id/trade · POST /sk/launch/:id/claim-fees
 *   GET  /sk/manip/instruments · GET /sk/manip/:inst/book
 *   POST /sk/manip/:inst/order · DELETE /sk/manip/order/:id
 *   POST /sk/manip/:inst/position · POST /sk/manip/position/:id/close
 *   GET  /sk/manip/positions · GET /sk/manip/:inst/tape · GET /sk/manip/:inst/whales
 *   GET  /sk/manip/board · GET /sk/manip/:inst/me
 * Bayraklar `SK_LAUNCH_ENABLED` · `SK_MANIP_ENABLED` KAPALI doğar → 404 =
 * modül bu sunucuda açık değil (dürüst satır, sahte kart yok).
 *
 * ═══ ÜÇ DÜRÜST HÂL ═══
 * OFFLINE (adres · oturum · ağ yok) · KAPALI (404 / hesap gerek) · BOŞ (200,
 * kimse lansman yapmamış). Örnek veri, kayıt oynatma, tohumdan kalabalık YOK.
 *
 * ═══ WS ═══
 * Server `sk:token {launchId, seq}` · `sk:manip {instrument}` yayını var
 * (`piyasa.channel.ts`), ama iOS da bugün ABONE OLMUYOR (`ws_sozlugu_guard`
 * Y4) — RN aynı kuralı tutar: sinyal yokken 5 sn yedek okuma, okumalar
 * ≤ 4 Hz (`nabiz.ts`). Kanal adları tek yerde (`PIYASA_KANALI`).
 */
import { apiClient, type ApiError } from '../../services/apiClient';
import { baglanabilir, oturumsuz } from './baglanti';
import type {
  Balinalar,
  BenimDurumum,
  Board,
  Defter,
  Emir,
  EmirSonucu,
  Enstrumanlar,
  IslemSonucu,
  Klines,
  KlineMum,
  LansmanAkisi,
  LansmanDetayi,
  MarkKlines,
  Pozisyon,
  Pozisyonlar,
  Serit,
  UcretTalebi,
} from './tipler';

/** Sinyal yokken ekranın yedek okuma aralığı (ms). */
export const YEDEK_OKUMA_MS = 5000;

/** WS konu ve alt türleri — TEK yer (abonelik bugün yok, iOS ile aynı). */
export const PIYASA_KANALI = { konu: 'sk', token: 'sk:token', manip: 'sk:manip' } as const;

/** Sunucunun 409/404 sözlüğü (iOS `SKPiyasaHatasi`). Her kod tek satır dürüst metin. */
export type PiyasaHatasi =
  | 'tickerGecersiz'
  | 'tickerAlinmis'
  | 'goldYok'
  | 'bakiyeYok'
  | 'tokenYok'
  | 'lansmanBitti'
  | 'kurucuDegil'
  | 'talepYok'
  | 'bugunTalepEdildi'
  | 'shortYok'
  | 'pozisyonAcik'
  | 'pozisyonAcikDegil'
  | 'emirAcikDegil'
  | 'bulunamadi'
  | 'modulKapali'
  /** 401 · 409 ACCOUNT_REQUIRED · 403 ACCOUNT_LINK_REQUIRED: sunucu cevap verdi, önce hesap bağlanmalı (iOS `hesapGerekli`, Blok 210; RN X45). */
  | 'hesapGerekli'
  | 'ulasilamadi'
  /** 429: sunucu sınırladı, istek işlenmedi — ret değil, bekleme (iOS `sinirli`, Onay 213 notu; RN X45). */
  | 'sinirli'
  /** Tanınmayan 4xx: sunucuya ULAŞILDI, isteği kabul etmedi (KARAR 97; iOS `SKPiyasaHatasi.istekReddi`) — OFFLINE yalan olur. */
  | 'istekReddi';

export class PiyasaIstekHatasi extends Error {
  constructor(public readonly tur: PiyasaHatasi, public readonly durum?: number) {
    super(tur);
  }
}

const KODLAR: Record<string, PiyasaHatasi> = {
  '400 TICKER_INVALID': 'tickerGecersiz',
  '409 TICKER_TAKEN': 'tickerAlinmis',
  '409 NO_GOLD': 'goldYok',
  '409 NO_FUNDS': 'bakiyeYok',
  '409 NO_TOKENS': 'tokenYok',
  '409 LAUNCH_EXPIRED': 'lansmanBitti',
  '403 NOT_CREATOR': 'kurucuDegil',
  '409 NOTHING_TO_CLAIM': 'talepYok',
  '409 ALREADY_CLAIMED_TODAY': 'bugunTalepEdildi',
  '409 SHORT_NOT_AVAILABLE': 'shortYok',
  '409 POSITION_OPEN': 'pozisyonAcik',
  '409 POSITION_NOT_OPEN': 'pozisyonAcikDegil',
  '409 ORDER_NOT_OPEN': 'emirAcikDegil',
  '404 LAUNCH_NOT_FOUND': 'bulunamadi',
  '404 INSTRUMENT_NOT_FOUND': 'bulunamadi',
  '404 ORDER_NOT_FOUND': 'bulunamadi',
  '404 POSITION_NOT_FOUND': 'bulunamadi',
  // RN X45 (iOS `case (401, _), (409, "ACCOUNT_REQUIRED"), (403, "ACCOUNT_LINK_REQUIRED"): return .hesapGerekli`):
  // eskiden `modulKapali` («açık değil») derdi — sunucu açıkken yalan.
  '409 ACCOUNT_REQUIRED': 'hesapGerekli',
  '403 ACCOUNT_LINK_REQUIRED': 'hesapGerekli',
};

/** Sınıflandırma dize değil KOD üstünden (iOS `SKPiyasaHatasi.sinifla`). */
export const hataSinifla = (e: unknown): PiyasaHatasi => {
  if (e instanceof PiyasaIstekHatasi) return e.tur;
  const h = e as Partial<ApiError> | undefined;
  const durum = h?.status;
  if (typeof durum !== 'number') return 'ulasilamadi';
  const tur = KODLAR[`${durum} ${h?.code ?? ''}`];
  if (tur) return tur;
  // iOS `SKPiyasaHatasi.sinifla` sırası (RN X41 + X45): kodlu satırlar (yukarıda) → 401 hesap → kodsuz 404 kapalı →
  // 429 sınırlı → öteki 4xx istek reddi (KARAR 97) → gerisi ulaşılamadı.
  if (durum === 401) return 'hesapGerekli';
  if (durum === 404) return 'modulKapali';
  if (durum === 429) return 'sinirli';
  if (durum >= 400 && durum <= 499) return 'istekReddi';
  return 'ulasilamadi';
};

type Yanit<T> = { data: T | undefined; error: ApiError | undefined };

/**
 * Kapı + hata: adres/oturum yoksa istek kurulmaz (oturum yoksa `hesapGerekli`, adres yoksa `ulasilamadi`); `apiClient`in `{ error }`u ve
 * taban adres yokken fırlayan `new URL()` aynı yoldan sınıflanır.
 */
const iste = async <T>(cagri: () => Promise<Yanit<T>>): Promise<T> => {
  // iOS `guard baglanabilir else { throw SKM3Istemci.oturumsuz ? .hesapGerekli : .ulasilamadi }` (KARAR 93; RN X46).
  if (!baglanabilir()) throw new PiyasaIstekHatasi(oturumsuz() ? 'hesapGerekli' : 'ulasilamadi');
  let y: Yanit<T>;
  try {
    y = await cagri();
  } catch {
    throw new PiyasaIstekHatasi('ulasilamadi');
  }
  if (y.error) throw new PiyasaIstekHatasi(hataSinifla(y.error), y.error.status);
  if (y.data === undefined || y.data === null) throw new PiyasaIstekHatasi('ulasilamadi');
  return y.data;
};

const yolParcasi = (s: string) => encodeURIComponent(s);

// ── Token Launch ────────────────────────────────────────────────────────

export const lansmanAkisi = () => iste(() => apiClient.get<LansmanAkisi>('/sk/launch/feed'));

export const lansmanAc = (g: { ad: string; ticker: string; devBuy: number; antiSniper: boolean; vestPct: number }) =>
  iste(() =>
    apiClient.post<LansmanDetayi>('/sk/launch', {
      name: g.ad,
      ticker: g.ticker,
      devBuy: g.devBuy,
      antiSniper: g.antiSniper,
      vestPct: g.vestPct,
    }),
  );

export const lansmanDetayi = (id: string) => iste(() => apiClient.get<LansmanDetayi>(`/sk/launch/${yolParcasi(id)}`));

/** `al` → `amount` sanal $; satış → `amount` token. `dev` lansman çantasından satar. */
export const islem = (id: string, al: boolean, miktar: number, dev = false) =>
  iste(() =>
    apiClient.post<IslemSonucu>(`/sk/launch/${yolParcasi(id)}/trade`, {
      side: al ? 'buy' : 'sell',
      amount: miktar,
      dev: dev ? true : undefined,
    }),
  );

export const ucretTalepEt = (id: string) =>
  iste(() => apiClient.post<UcretTalebi>(`/sk/launch/${yolParcasi(id)}/claim-fees`));

// ── Manipulation ────────────────────────────────────────────────────────

export const enstrumanlar = () => iste(() => apiClient.get<Enstrumanlar>('/sk/manip/instruments'));

export const defter = (inst: string) => iste(() => apiClient.get<Defter>(`/sk/manip/${yolParcasi(inst)}/book`));

export const emirVer = (inst: string, alis: boolean, fiyat: number, adet: number) =>
  iste(() =>
    apiClient.post<EmirSonucu>(`/sk/manip/${yolParcasi(inst)}/order`, {
      side: alis ? 'BUY' : 'SELL',
      price: fiyat,
      size: adet,
    }),
  );

export const emirIptal = (id: string) => iste(() => apiClient.delete<Emir>(`/sk/manip/order/${yolParcasi(id)}`));

export const pozisyonAc = (inst: string, long: boolean, teminat: number) =>
  iste(() =>
    apiClient.post<Pozisyon>(`/sk/manip/${yolParcasi(inst)}/position`, {
      side: long ? 'long' : 'short',
      margin: teminat,
    }),
  );

export const pozisyonKapat = (id: string) =>
  iste(() => apiClient.post<Pozisyon>(`/sk/manip/position/${yolParcasi(id)}/close`));

export const pozisyonlar = () => iste(() => apiClient.get<Pozisyonlar>('/sk/manip/positions'));

export const serit = (inst: string, limit = 12) =>
  iste(() => apiClient.get<Serit>(`/sk/manip/${yolParcasi(inst)}/tape`, { params: { limit } }));

export const balinalar = (inst: string) => iste(() => apiClient.get<Balinalar>(`/sk/manip/${yolParcasi(inst)}/whales`));

export const board = () => iste(() => apiClient.get<Board>('/sk/manip/board'));

export const benimDurumum = (inst: string) => iste(() => apiClient.get<BenimDurumum>(`/sk/manip/${yolParcasi(inst)}/me`));

// ── Piyasa geçmişi (RN X41 ← iOS `SKPiyasaServisi.klines` / `markKlines`, Blok 544 · S-P08g) ─────────

/**
 * `GET /market/klines?symbol&interval&limit[&startTime]` — kapanmış mumlar + oluşan son mum, hacimli. Kaynak yoksa uç
 * 503 `KLINES_OFFLINE` (veri uydurulmaz → `ulasilamadi`). Aralık çağıranın (dersin `IV` sabiti, sunucudan); burada yazılı
 * değil. `baslangicMs` yoksa istek birebir eskisi (iOS Brif 546).
 */
export const klines = (sembol: string, aralik: string, limit: number, baslangicMs?: number): Promise<KlineMum[]> =>
  iste(() =>
    apiClient.get<Klines>('/market/klines', {
      params: { symbol: sembol, interval: aralik, limit, ...(baslangicMs === undefined ? {} : { startTime: baslangicMs }) },
    }),
  ).then(y => y.candles);

/** `GET /market/mark-klines?symbol&interval&limit` — USDⓈ-M perp MARK mumları (hacim 0); kaynak yoksa 503 `MARK_KLINES_OFFLINE`. */
export const markKlines = (sembol: string, aralik: string, limit: number): Promise<KlineMum[]> =>
  iste(() => apiClient.get<MarkKlines>('/market/mark-klines', { params: { symbol: sembol, interval: aralik, limit } })).then(
    y => y.candles,
  );

/** Ekran modellerinin bağımlılığı — testte gerçek ağ yerine sahte taşıma verilir. */
export const piyasaServisi = {
  lansmanAkisi,
  lansmanAc,
  lansmanDetayi,
  islem,
  ucretTalepEt,
  enstrumanlar,
  defter,
  emirVer,
  emirIptal,
  pozisyonAc,
  pozisyonKapat,
  pozisyonlar,
  serit,
  balinalar,
  board,
  benimDurumum,
  klines,
  markKlines,
};
export type PiyasaServisi = typeof piyasaServisi;
