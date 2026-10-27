/**
 * TRAIN uçları (Blok 519) — iOS `SKTrainServisi`nin RN kapısı.
 *
 *   GET  /sk/train/home              bugünün dersi · yollar · sayaçlar · ustalık · nabız
 *   GET  /sk/train/dersler?yol=      yalnız yayındaki ve oynanabilir dersler (süzgeç sunucuda)
 *   GET  /sk/train/dersler/:id       kart + nasıl çalışır + kaynak izli sabitler
 *   POST /sk/train/dersler/:id/sefer idempotent: açık sefer varsa o döner
 *   GET  /sk/train/sefer/:id         defter · bakiye · karne · sıradaki tur
 *   POST /sk/train/sefer/:id/tur     { kalip, karar } + Idempotency-Key
 *   POST /sk/train/tur/:id/karar     açık tur içindeki karar (P02 giriş …)
 *   GET  /sk/train/sinyaller         oyuncunun açık P02 pencereleri
 *   GET  /sk/train/yollar            yollar + ustalık
 *
 * Server `features/sk-train/train.route.ts`. `SK_TRAIN_ENABLED` kapalı doğar:
 * kapalıyken uç KODSUZ 404 döner → `modulKapali` ("NOT OPEN ON THIS SERVER").
 * Kodlu 404 (`LESSON_NOT_FOUND` …) modül kapısı değil, kayıt yok demektir.
 * Sunucunun İngilizce `message`ı ekrana girmez: metin yalnız katalogdan.
 * Satın alma · kilit açtırma · ödül talep ucu YOK (Server'da da yok).
 */
import { apiClient, type ApiError } from '../../../services/apiClient';
import {
  dersCoz, derslerCoz, homeCoz, seferCoz, sinyallerCoz, turCoz, yollarCoz,
  type AcikSinyal, type DersDetay, type DersKarti, type HamNesne, type Sefer, type TrainHome, type TrainKalip,
  type Tur, type YollarCevabi,
} from './tipler';
import { t } from './dil';

/** iOS `SKTrainHatasi` — vakalar ve sınıflama birebir. */
export type TrainHatasi =
  | { tur: 'fiyatYok' }
  | { tur: 'kilitli'; kosul?: string }
  | { tur: 'pencereKapali' }
  | { tur: 'turKapali' }
  | { tur: 'seferKapali' }
  | { tur: 'gecersizKarar' }
  | { tur: 'hazirDegil' }
  | { tur: 'bulunamadi' }
  | { tur: 'modulKapali' }
  | { tur: 'hesapGerekli' }
  | { tur: 'ulasilamadi' };

export const hataSinifla = (e: Pick<ApiError, 'status' | 'code' | 'details'> | undefined): TrainHatasi => {
  if (!e || e.status === undefined) return { tur: 'ulasilamadi' };
  const { status, code } = e;
  if (status === 409 && code === 'MARKET_OFFLINE') return { tur: 'fiyatYok' };
  if (status === 409 && code === 'LESSON_LOCKED') {
    const d = e.details as { kosul?: unknown } | undefined;
    return { tur: 'kilitli', kosul: typeof d?.kosul === 'string' ? d.kosul : undefined };
  }
  if (status === 409 && code === 'WINDOW_CLOSED') return { tur: 'pencereKapali' };
  if (status === 409 && code === 'ROUND_CLOSED') return { tur: 'turKapali' };
  if (status === 409 && code === 'CAMPAIGN_CLOSED') return { tur: 'seferKapali' };
  if (status === 400 && code === 'INVALID_DECISION') return { tur: 'gecersizKarar' };
  if (status === 409 && code === 'LESSON_NOT_READY') return { tur: 'hazirDegil' };
  if (status === 404 && (code === 'LESSON_NOT_FOUND' || code === 'CAMPAIGN_NOT_FOUND' || code === 'ROUND_NOT_FOUND')) {
    return { tur: 'bulunamadi' };
  }
  if (status === 404 && !code) return { tur: 'modulKapali' };
  // Train Server bugün yalnız 401 üretir (`train.route.ts` `oku`; `TRAIN_HATA_HTTP`te ACCOUNT_* yok).
  // 409 ACCOUNT_REQUIRED / 403 ACCOUNT_LINK_REQUIRED iOS `SKTrainHatasi.sinifla` eşi olarak kalır
  // (aynı kodlar `/sk/*` kimlikli uçlarında var); eksiltme yok, ölü dal olduğu bilinerek.
  if (status === 401 || (status === 409 && code === 'ACCOUNT_REQUIRED') || (status === 403 && code === 'ACCOUNT_LINK_REQUIRED')) {
    return { tur: 'hesapGerekli' };
  }
  return { tur: 'ulasilamadi' };
};

/** Tek satır — (anahtar, EN varsayılanı); iOS `metinAnahtari` birebir. */
const HATA_METNI: Record<TrainHatasi['tur'], [string, string]> = {
  fiyatYok: ['sk.train.hata.MARKET_OFFLINE', 'OFFLINE · no live price, no round opens.'],
  kilitli: ['sk.train.hata.LESSON_LOCKED', 'Not yet: the condition is written above.'],
  pencereKapali: ['sk.train.hata.WINDOW_CLOSED', 'The decision window has closed.'],
  turKapali: ['sk.train.hata.ROUND_CLOSED', 'This round is already closed.'],
  seferKapali: ['sk.train.hata.CAMPAIGN_CLOSED', 'This campaign has already ended.'],
  gecersizKarar: ['sk.train.hata.INVALID_DECISION', 'That choice is not valid for this round.'],
  hazirDegil: ['sk.train.kok.kapali', 'No lesson is open to play.'],
  bulunamadi: ['sk.train.kok.kapali', 'No lesson is open to play.'],
  modulKapali: ['sk.m3.durum.kapali', 'NOT OPEN ON THIS SERVER'],
  hesapGerekli: ['sk.paket.hata.hesap', 'Connect your account with Apple or Google first.'],
  ulasilamadi: ['sk.m3.durum.offline', 'OFFLINE · NOT CONNECTED'],
};

const metinVeya = (anahtar: string, yedek: string): string => {
  const m = t(anahtar);
  return m === anahtar ? yedek : m;
};

export const hataMetni = (h: TrainHatasi): string => metinVeya(...HATA_METNI[h.tur]);

/** iOS `SKM3KokDurumu` — kökün ve listelerin tek satır hâli. */
export type KokDurumu = 'soruluyor' | 'offline' | 'bos' | 'kapali' | 'hesap' | 'acik';

/** iOS `SKM3KokDurumu(trainHatasi:)`: kodsuz 404 kapalı · hesap ayrı · gerisi OFFLINE. */
export const kokDurumu = (h: TrainHatasi): KokDurumu =>
  h.tur === 'modulKapali' ? 'kapali' : h.tur === 'hesapGerekli' ? 'hesap' : h.tur === 'hazirDegil' || h.tur === 'bulunamadi' ? 'bos' : 'offline';

const DURUM_METNI: Record<KokDurumu, [string, string]> = {
  soruluyor: ['sk.m3.durum.soruluyor', 'CONNECTING…'],
  offline: ['sk.m3.durum.offline', 'OFFLINE · NOT CONNECTED'],
  bos: ['sk.train.kok.kapali', 'No lesson is open to play.'],
  kapali: ['sk.m3.durum.kapali', 'NOT OPEN ON THIS SERVER'],
  hesap: ['sk.paket.hata.hesap', 'Connect your account with Apple or Google first.'],
  acik: ['sk.m3.durum.soruluyor', ''],
};
export const durumMetni = (d: KokDurumu): string => metinVeya(...DURUM_METNI[d]);

export type Sonuc<T> = { veri: T; hata?: undefined } | { veri?: undefined; hata: TrainHatasi };
type HamCevap = { data?: unknown; error?: ApiError };

/** `apiClient` taban adresi yokken FIRLATIR (sefer/servis.ts dersi): fırlayan istek de cevapsızdır. */
const istek = async <T>(cagri: () => Promise<HamCevap>, coz: (v: unknown) => T | null): Promise<Sonuc<T>> => {
  let ham: HamCevap;
  try {
    ham = await cagri();
  } catch {
    return { hata: { tur: 'ulasilamadi' } };
  }
  if (ham.error) return { hata: hataSinifla(ham.error) };
  const veri = coz(ham.data);
  return veri === null ? { hata: { tur: 'ulasilamadi' } } : { veri };
};

/** Tur açılışının tekrar anahtarı (`^[A-Za-z0-9_-]{8,64}$`). */
export const yeniAnahtar = (): string => {
  const harf = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let s = '';
  for (let i = 0; i < 32; i++) s += harf[Math.floor(Math.random() * harf.length)];
  return s;
};

export const homeOku = (): Promise<Sonuc<TrainHome>> => istek(() => apiClient.get('/sk/train/home'), homeCoz);

export const derslerOku = (yol?: string): Promise<Sonuc<DersKarti[]>> =>
  istek(() => (yol ? apiClient.get(`/sk/train/dersler?yol=${encodeURIComponent(yol)}`) : apiClient.get('/sk/train/dersler')), derslerCoz);

export const dersOku = (id: string): Promise<Sonuc<DersDetay>> =>
  istek(() => apiClient.get(`/sk/train/dersler/${encodeURIComponent(id)}`), dersCoz);

export const seferAc = (dersId: string): Promise<Sonuc<Sefer>> =>
  istek(() => apiClient.post(`/sk/train/dersler/${encodeURIComponent(dersId)}/sefer`, {}), seferCoz);

export const seferOku = (id: string): Promise<Sonuc<Sefer>> =>
  istek(() => apiClient.get(`/sk/train/sefer/${encodeURIComponent(id)}`), seferCoz);

export const turAc = (seferId: string, kalip: TrainKalip, karar: HamNesne, anahtar: string): Promise<Sonuc<Tur>> =>
  istek(
    () => apiClient.post(`/sk/train/sefer/${encodeURIComponent(seferId)}/tur`, { kalip, karar }, { headers: { 'Idempotency-Key': anahtar } }),
    turCoz,
  );

export const kararVer = (turId: string, karar: HamNesne): Promise<Sonuc<Tur>> =>
  istek(() => apiClient.post(`/sk/train/tur/${encodeURIComponent(turId)}/karar`, { karar }), turCoz);

export const sinyallerOku = (): Promise<Sonuc<AcikSinyal[]>> => istek(() => apiClient.get('/sk/train/sinyaller'), sinyallerCoz);

export const yollarOku = (): Promise<Sonuc<YollarCevabi>> => istek(() => apiClient.get('/sk/train/yollar'), yollarCoz);
