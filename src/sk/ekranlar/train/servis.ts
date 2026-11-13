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
import { t, tf } from './dil';
import { sayiMetni, seciliParaDili } from '../../sayi/sayi';
import { gecikme } from './grafik/sunum';
import {
  BOLGE_RET_NEDENLERI, IKILI_RED_NEDENLERI, KABUL_RET_RET_NEDENLERI, KUTU_DEGISTI_NEDENLERI, REJIM_KILIT_NEDENLERI,
} from './sozlesme/sunucu';

/** iOS `SKTrainHatasi` — vakalar ve sınıflama birebir (R-P: Server `TRAIN_HATA_HTTP` + `details.neden` adları üretilmiş listelerden). */
export type TrainHatasi =
  | { tur: 'fiyatYok' }
  /** 409 MARKET_OFFLINE `neden` GOSTERGE_YOK (P14): fiyat var, gösterge için günlük kapanış yetmedi. */
  | { tur: 'gostergeYok' }
  /** 409 MARKET_OFFLINE `neden` SAAT_OTURUYOR (P08): fiyat var, biten saat henüz kapanmış okunmuyor — OFFLINE değil. */
  | { tur: 'saatOturuyor' }
  /** 409 MARKET_OFFLINE `neden` FUNDING_BEKLIYOR (P08): funding anı geçti, kayıt gelmedi. */
  | { tur: 'fundingBekliyor' }
  | { tur: 'kilitli'; kosul?: string }
  /** 409 LESSON_LOCKED `neden` ERTESI_GUN (KARAR 139): yeni sefer `acilis` anında (sunucunun ISO'su). */
  | { tur: 'ertesiGun'; acilis?: string }
  | { tur: 'pencereKapali' }
  | { tur: 'turKapali' }
  | { tur: 'seferKapali' }
  | { tur: 'gecersizKarar' }
  /** 400 INVALID_DECISION `neden` ESZAMANLI (X58 N2): sefer o anda değişti, yazım yok — seçim geçersiz DEĞİL. */
  | { tur: 'eszamanli' }
  /** 400 INVALID_DECISION `neden` ∈ `BOLGE_RET_NEDENLERI` (P04; TUR_DOLU ortak, kalıbı ders bilir). */
  | { tur: 'bolgeReddi'; neden: BolgeReddi; esik?: number }
  /** 400 INVALID_DECISION `neden` ZIYARET_YOK (yalnız P17; öteki dördü `bolgeReddi`den kalıp çevirir). */
  | { tur: 'kabulRetReddi'; neden: KabulRetReddi; esik?: number }
  /** 400 INVALID_DECISION `neden` ∈ P09 kilit nedenleri (MAXO · SPACE · HAZIR_DEGIL); SPACE'te `kalanMum`. */
  | { tur: 'rejimReddi'; neden: RejimReddi; kalanMum?: number }
  /** 409 BOX_CHANGED (P09): görülen kutu ≠ kilitlenecek kutu; bilinmeyen neden `undefined` → genel satır. */
  | { tur: 'kutuDegisti'; neden?: KutuDegistiNedeni }
  /** 400 INVALID_DECISION `neden` ∈ `IKILI_RED_NEDENLERI` (P10). */
  | { tur: 'ikiliReddi'; neden: IkiliReddi }
  | { tur: 'pencereEski' }
  | { tur: 'pencereKullanildi' }
  | { tur: 'kartAcik' }
  | { tur: 'hazirDegil' }
  | { tur: 'bulunamadi' }
  | { tur: 'modulKapali' }
  | { tur: 'hesapGerekli' }
  /** 429 (önizleme oyuncu başına dakikada sınırlı, Server 528-d1): tek dürüst satır, ardışık istek yok. */
  | { tur: 'sinirli' }
  /** Tanınmayan 4xx: sunucuya ulaşıldı, isteği kabul etmedi — «OFFLINE» demek yalan olur (KARAR 97). */
  | { tur: 'istekReddi' }
  | { tur: 'ulasilamadi' };

type BolgeReddi = (typeof BOLGE_RET_NEDENLERI)[number];
type KabulRetReddi = (typeof KABUL_RET_RET_NEDENLERI)[number];
type RejimReddi = Exclude<(typeof REJIM_KILIT_NEDENLERI)[number], 'OFFLINE'>;
type KutuDegistiNedeni = (typeof KUTU_DEGISTI_NEDENLERI)[number];
type IkiliReddi = (typeof IKILI_RED_NEDENLERI)[number];
const icinde = <T extends string>(liste: readonly T[], v: unknown): v is T => typeof v === 'string' && (liste as readonly string[]).includes(v);
/** `sinifla`da P09 adları TUR_DOLU'suz (TUR_DOLU P04'e düşer, `dersle` çevirir); OFFLINE ret değil (409 ailesi). */
const REJIM_RET: readonly RejimReddi[] = REJIM_KILIT_NEDENLERI.filter((n): n is RejimReddi => n !== 'TUR_DOLU' && n !== 'OFFLINE');

export const hataSinifla = (e: Pick<ApiError, 'status' | 'code' | 'details'> | undefined): TrainHatasi => {
  if (!e || e.status === undefined) return { tur: 'ulasilamadi' };
  const { status, code } = e;
  const d = (e.details && typeof e.details === 'object' ? e.details : {}) as Record<string, unknown>;
  const metin = (v: unknown) => (typeof v === 'string' ? v : undefined);
  const neden = d.neden;
  if (status === 409 && code === 'MARKET_OFFLINE') {
    if (neden === 'SAAT_OTURUYOR') return { tur: 'saatOturuyor' };
    if (neden === 'FUNDING_BEKLIYOR') return { tur: 'fundingBekliyor' };
    if (neden === 'GOSTERGE_YOK') return { tur: 'gostergeYok' };
    return { tur: 'fiyatYok' };
  }
  if (status === 409 && code === 'LESSON_LOCKED') {
    if (neden === 'ERTESI_GUN') return { tur: 'ertesiGun', acilis: metin(d.acilis) };
    return { tur: 'kilitli', kosul: metin(d.kosul) };
  }
  if (status === 409 && code === 'WINDOW_CLOSED') return { tur: 'pencereKapali' };
  if (status === 409 && code === 'ROUND_CLOSED') return { tur: 'turKapali' };
  if (status === 409 && code === 'CAMPAIGN_CLOSED') return { tur: 'seferKapali' };
  if (status === 400 && code === 'INVALID_DECISION') {
    // X58 N2: eşzamanlı istek ötekilerden önce; P04 adları önce (TUR_DOLU ortak), sonra P09, P17'nin kendi adı, P10.
    if (neden === 'ESZAMANLI') return { tur: 'eszamanli' };
    if (icinde(BOLGE_RET_NEDENLERI, neden)) return { tur: 'bolgeReddi', neden };
    if (icinde(REJIM_RET, neden)) {
      const k = d.kalanMum;
      return { tur: 'rejimReddi', neden, kalanMum: typeof k === 'number' && Number.isFinite(k) ? k : undefined };
    }
    if (neden === 'ZIYARET_YOK') return { tur: 'kabulRetReddi', neden };
    if (icinde(IKILI_RED_NEDENLERI, neden)) return { tur: 'ikiliReddi', neden };
    return { tur: 'gecersizKarar' };
  }
  if (status === 409 && code === 'BOX_CHANGED') return { tur: 'kutuDegisti', neden: icinde(KUTU_DEGISTI_NEDENLERI, neden) ? neden : undefined };
  if (status === 409 && code === 'PENCERE_ESKI') return { tur: 'pencereEski' };
  if (status === 409 && code === 'PENCERE_KULLANILDI') return { tur: 'pencereKullanildi' };
  if (status === 409 && code === 'KART_ACIK') return { tur: 'kartAcik' };
  if (status === 409 && code === 'LESSON_NOT_READY') return { tur: 'hazirDegil' };
  if (status === 404 && (code === 'LESSON_NOT_FOUND' || code === 'CAMPAIGN_NOT_FOUND' || code === 'ROUND_NOT_FOUND' || code === 'PREVIEW_NOT_FOUND')) {
    return { tur: 'bulunamadi' };
  }
  if (status === 404 && !code) return { tur: 'modulKapali' };
  // Train Server bugün yalnız 401 üretir (`train.route.ts` `oku`; `TRAIN_HATA_HTTP`te ACCOUNT_* yok).
  // 409 ACCOUNT_REQUIRED / 403 ACCOUNT_LINK_REQUIRED iOS `SKTrainHatasi.sinifla` eşi olarak kalır
  // (aynı kodlar `/sk/*` kimlikli uçlarında var); eksiltme yok, ölü dal olduğu bilinerek.
  if (status === 401 || (status === 409 && code === 'ACCOUNT_REQUIRED') || (status === 403 && code === 'ACCOUNT_LINK_REQUIRED')) {
    return { tur: 'hesapGerekli' };
  }
  if (status === 429) return { tur: 'sinirli' };
  if (status >= 400 && status <= 499) return { tur: 'istekReddi' };
  return { tur: 'ulasilamadi' };
};

/** iOS `SKTrainHatasi.kararReddi`: oyuncunun seçimi reddedildi (zarar rengi + `error` sesi); öteki satırlar soluk. */
export const kararReddiMi = (h: TrainHatasi): boolean =>
  h.tur === 'gecersizKarar' || h.tur === 'bolgeReddi' || h.tur === 'kabulRetReddi' || h.tur === 'rejimReddi' || h.tur === 'ikiliReddi';

/** Tek satır — (anahtar, EN varsayılanı); iOS `metinAnahtari` birebir. */
const GENEL_400: [string, string] = ['sk.train.hata.INVALID_DECISION', 'That choice is not valid for this round.'];
const RET_METNI: Record<string, [string, string]> = {
  'bolge.MAXZ': ['sk.train.p04.ret.MAXZ', 'The open-zone limit is reached. One must be scored first.'],
  'bolge.FIYATI_KAPSIYOR': ['sk.train.p04.ret.FIYATI_KAPSIYOR', 'The zone covers the live price. Draw it above or below.'],
  'bolge.FIYATA_YAKIN': ['sk.train.p04.ret.FIYATA_YAKIN', 'Too close to the live price. Leave at least %@ ATR.'],
  'bolge.TUR_DOLU': ['sk.train.p04.ret.TUR_DOLU', 'This round is already full. Draw again.'],
  'kabulRet.MAXZ': ['sk.train.p17.ret.MAXZ', 'The open-zone limit is reached. One must be scored first.'],
  'kabulRet.FIYATI_KAPSIYOR': ['sk.train.p17.ret.FIYATI_KAPSIYOR', 'The zone covers the live price. Mark it above or below.'],
  'kabulRet.FIYATA_YAKIN': ['sk.train.p17.ret.FIYATA_YAKIN', 'Too close to the live price. Leave at least %@ ATR.'],
  'kabulRet.TUR_DOLU': ['sk.train.p17.ret.TUR_DOLU', 'This round is already full. Mark again.'],
  'kabulRet.ZIYARET_YOK': ['sk.train.p17.ret.ZIYARET_YOK', 'Price has not been here in 5 days. Mark a level it visited.'],
  'rejim.MAXO': ['sk.train.p09.kilit.MAXO', '3 reads are open. A slot frees when one is scored.'],
  // SPACE çoğul cümle (kalan mum) kalıbın işi (P09 dilimi); burada genel 400 satırı (iOS aynı).
  'rejim.SPACE': GENEL_400,
  'rejim.TUR_DOLU': ['sk.train.p09.kilit.TUR_DOLU', 'All 3 reads of this round are locked. Results come as each window closes.'],
  'rejim.HAZIR_DEGIL': ['sk.train.p09.kilit.HAZIR_DEGIL', 'Waiting for 16 closed candles and ATR.'],
  'kutu.KAPANIS': ['sk.train.p09.kutuDegisti.KAPANIS', 'A new candle closed and the box moved. Check it and lock again.'],
  'kutu.OTURUYOR': ['sk.train.p09.kutuDegisti.OTURUYOR', 'The 15M candle is settling. Lock again in a few seconds.'],
  'ikili.AYNI_COIN': ['sk.train.p10.kilit.AYNI_COIN', 'Pick two different coins.'],
  'ikili.BEKLEYEN_VAR': ['sk.train.p10.kilit.BEKLEYEN_VAR', "Waiting for the previous guess's record."],
  'ikili.TUR_DOLU': ['sk.train.p10.kilit.TUR_DOLU', 'This round is complete: all its guesses are measured.'],
  // LISTE_DISI · ADIM istemcinin kurduğu gövdede doğmaz → genel 400 satırı (iOS aynı).
  'ikili.LISTE_DISI': GENEL_400,
  'ikili.ADIM': GENEL_400,
};
const HATA_METNI: Record<TrainHatasi['tur'], [string, string]> = {
  fiyatYok: ['sk.train.hata.MARKET_OFFLINE', 'OFFLINE · no live price, no round opens.'],
  gostergeYok: ['sk.train.p14.kur.alimYokGosterge', 'No gauge: daily closes missing. Nothing was bought.'],
  saatOturuyor: ['sk.train.tasfiye.saatOturuyor', 'The hourly candle is settling. Opening in a few seconds.'],
  fundingBekliyor: ['sk.train.tasfiye.fundingBekliyor', 'Funding record is pending.'],
  kilitli: ['sk.train.hata.LESSON_LOCKED', 'Not yet: the condition is written above.'],
  ertesiGun: ['sk.train.hata.LESSON_LOCKED', 'Not yet: the condition is written above.'],
  pencereKapali: ['sk.train.hata.WINDOW_CLOSED', 'The decision window has closed.'],
  turKapali: ['sk.train.hata.ROUND_CLOSED', 'This round is already closed.'],
  seferKapali: ['sk.train.hata.CAMPAIGN_CLOSED', 'This campaign has already ended.'],
  gecersizKarar: GENEL_400,
  eszamanli: ['sk.train.hata.ESZAMANLI', 'The campaign changed in the meantime. Nothing was saved. Try again.'],
  bolgeReddi: GENEL_400,
  kabulRetReddi: GENEL_400,
  rejimReddi: GENEL_400,
  kutuDegisti: ['sk.train.hata.BOX_CHANGED', 'The box changed. Check it and lock again.'],
  ikiliReddi: GENEL_400,
  pencereEski: ['sk.train.hata.PENCERE_ESKI', "A new day's window is ready. Check the chart and lock again."],
  pencereKullanildi: ['sk.train.hata.PENCERE_KULLANILDI', 'This window already has a card.'],
  kartAcik: ['sk.train.hata.KART_ACIK', 'A card is already open.'],
  hazirDegil: ['sk.train.kok.kapali', 'No lesson is open to play.'],
  bulunamadi: ['sk.train.kok.kapali', 'No lesson is open to play.'],
  modulKapali: ['sk.m3.durum.kapali', 'NOT OPEN ON THIS SERVER'],
  hesapGerekli: ['sk.paket.hata.hesap', 'Connect your account with Apple or Google first.'],
  sinirli: ['errors.backend.rateLimited', 'Too many attempts. Give it a minute and try again.'],
  istekReddi: ['errors.http.badRequest', 'Invalid request'],
  ulasilamadi: ['sk.m3.durum.offline', 'OFFLINE · NOT CONNECTED'],
};

/** Hatanın (anahtar, EN varsayılanı) çifti — ret nedenli vakalar nedenin satırını alır. */
export const hataAnahtari = (h: TrainHatasi): [string, string] => {
  const ret =
    h.tur === 'bolgeReddi' ? `bolge.${h.neden}` : h.tur === 'kabulRetReddi' ? `kabulRet.${h.neden}` : h.tur === 'rejimReddi' ? `rejim.${h.neden}`
      : h.tur === 'kutuDegisti' && h.neden ? `kutu.${h.neden}` : h.tur === 'ikiliReddi' ? `ikili.${h.neden}` : null;
  return (ret && RET_METNI[ret]) || HATA_METNI[h.tur];
};

const metinVeya = (anahtar: string, yedek: string): string => {
  const m = t(anahtar);
  return m === anahtar ? yedek : m;
};

/**
 * Tek satır (iOS `SKTrainHatasi.metin`): FIYATA_YAKIN `%@` = sunucunun eşiği (`dersle` ile ders sabiti `MINGAP`), eşik yoksa
 * genel 400 satırı (boş yer yok). P09 SPACE çoğul cümlesi ve ERTESI_GUN açılış saati kalıp/oynatıcı dilimlerinin işi; burada
 * iOS'un eşik/saat yok yedeği (genel 400 · kilit satırı).
 */
export const hataMetni = (h: TrainHatasi): string => {
  if ((h.tur === 'bolgeReddi' || h.tur === 'kabulRetReddi') && h.neden === 'FIYATA_YAKIN') {
    const [anahtar] = hataAnahtari(h);
    // Eşik ya da katalog satırı yoksa genel 400 satırı (boş yer yok, uydurma söz yok); tutucu `tf`in konumlu kapısından.
    if (h.esik === undefined || t(anahtar) === anahtar) return metinVeya(...GENEL_400);
    return tf(anahtar, sayiMetni(h.esik, seciliParaDili(), { min: 0, max: 2 }));
  }
  return metinVeya(...hataAnahtari(h));
};

/** iOS `yinelenir` (566): aynı istek kısa süre sonra yeniden denenebilir — ağ ya da sunucu «şimdi değil» dedi. */
export const yinelenirMi = (h: TrainHatasi): boolean => h.tur === 'ulasilamadi' || h.tur === 'sinirli' || h.tur === 'eszamanli';

/**
 * iOS `dersle`: P04 adlı ret dersin kalıbına çevrilir (kalıbı ders bilir, kod değil) — P17 `kabulRetReddi` (FIYATA_YAKIN
 * eşiği `MINGAP`) · P09 TUR_DOLU `rejimReddi` · P10 TUR_DOLU `ikiliReddi` · P04 FIYATA_YAKIN eşiği `MINGAP`. Sayı sunucunun.
 */
export const dersle = (h: TrainHatasi, ders: Pick<DersDetay, 'kalip' | 'sabitler'>): TrainHatasi => {
  const m = ders.sabitler.MINGAP?.deger;
  const esik = typeof m === 'number' && Number.isFinite(m) ? m : undefined;
  if (h.tur !== 'bolgeReddi') return h;
  if (ders.kalip === 'kabul-ret') return { tur: 'kabulRetReddi', neden: h.neden, esik: h.neden === 'FIYATA_YAKIN' ? esik : undefined };
  if (ders.kalip === 'rejim' && h.neden === 'TUR_DOLU') return { tur: 'rejimReddi', neden: 'TUR_DOLU' };
  if (ders.kalip === 'ikili' && h.neden === 'TUR_DOLU') return { tur: 'ikiliReddi', neden: 'TUR_DOLU' };
  if (h.neden === 'FIYATA_YAKIN' && h.esik === undefined) return { ...h, esik };
  return h;
};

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

/** Önizleme sorgusu (Server `*OnizlemeSorgusuSemasi`, dize ya da sayı; boş değer gönderilmez). */
export type OnizlemeSorgusu = Readonly<Record<string, string | number | undefined>>;

/**
 * `GET /sefer/:id/onizleme` — tur açılmadan kararın sunucu sayıları (Blok 528; sorguyu dersin kalıbı doğrular). Cevabın
 * şeklini kalıbın sözleşmesi sınar (`tipler/<kalip>.ts › onizlemeEtiketle`); şekle uymayan cevap `ulasilamadi`.
 */
export const onizlemeOku = <T>(seferId: string, coz: (v: unknown) => T | null, sorgu: OnizlemeSorgusu = {}): Promise<Sonuc<T>> => {
  const q = Object.entries(sorgu)
    .filter((x): x is [string, string | number] => x[1] !== undefined && x[1] !== '')
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join('&');
  const id = encodeURIComponent(seferId);
  return istek(() => (q ? apiClient.get(`/sk/train/sefer/${id}/onizleme?${q}`) : apiClient.get(`/sk/train/sefer/${id}/onizleme`)), coz);
};

/** Önizleme döngüsünü bitiren hatalar (iOS kalıp döngüleri): modül kapalı · hesap · kayıt yok · sefer kapalı. */
export const ONIZLEME_KALICI: ReadonlySet<TrainHatasi['tur']> = new Set(['modulKapali', 'hesapGerekli', 'bulunamadi', 'seferKapali']);

/**
 * Önizleme ritmi (iOS `SKKalipRejim.onizlemeDongusu` · `IstekGeriCekilme` kalıbı) — React'sız tek döngü, `durdur` döner.
 * Kalıp onu YALNIZ `baglam.etkin` iken kurar (ekranda + öndeyken; arkada istek yok, Blok 527). Cevap → `bekle(veri)` ms
 * sonra yeniden (`null` = dur); hata → kalıcıysa dur, değilse geri çekilme 1·2·4…30 sn (429 tavanda, yarısı rastgele).
 * Hata da `yaz`a gider: kalıp OFFLINE ile «sunucu reddetti»yi ayırır (KARAR 97). Tek uçan istek; durdurulunca cevap yazılmaz.
 */
export const onizlemeRitmi = <T>(o: {
  sor: () => Promise<Sonuc<T>>;
  yaz: (s: Sonuc<T>) => void;
  bekle: (veri: T) => number | null;
  /** Kalıbın kendi hata beklemesi (ms; ör. iOS P01: 429 → 5 sn, öteki ≥ 5 sn); yoksa geri çekilme. Kalıcı hata yine durur. */
  hataBekle?: (hata: TrainHatasi) => number;
  rastgele?: () => number;
}): (() => void) => {
  let durdu = false;
  let id: ReturnType<typeof setTimeout> | undefined;
  let deneme = 0;
  const tur = async () => {
    const s = await o.sor();
    if (durdu) return;
    o.yaz(s);
    let ms: number | null;
    if (s.hata) {
      if (ONIZLEME_KALICI.has(s.hata.tur)) return;
      deneme += 1;
      ms = o.hataBekle ? o.hataBekle(s.hata) : gecikme(deneme, s.hata.tur === 'sinirli', (o.rastgele ?? Math.random)()) * 1000;
    } else {
      deneme = 0;
      ms = o.bekle(s.veri);
    }
    if (ms === null || durdu) return;
    id = setTimeout(tur, Math.max(0, ms));
  };
  tur();
  return () => {
    durdu = true;
    if (id) clearTimeout(id);
  };
};
