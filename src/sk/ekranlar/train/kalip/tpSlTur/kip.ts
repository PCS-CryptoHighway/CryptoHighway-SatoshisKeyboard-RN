/**
 * TRAIN · `tp-sl-tur` kip seçimi (R-1) — iOS `SKKalipTpSlTur.kip` birebir.
 *
 * Server `kalip/tp-sl-tur.ts` dört dersi tek kalıpta yürütür; görünüm dersi SABİTLERİNDEN tanır, ders adı koda gömülmez
 * (KARAR 149, iOS nöbeti `sk_tpsl_kip_yok_p11`): sıra iOS'unki —
 *   P01 `TP_SL_MIN/MAX/ADIM` (+ `TP_SL_VARSAYILAN`) → P11 `STOP_MIN/MAX/ADIM` + `TP_KAT` + `IVLER` (+ `IV`) →
 *   P12 `SL_ATR` > 0 ∧ `TP_KAT` > 0 ∧ `ELLE_KAPANIS` = 1 ve öteki kiplerin ayırt edici adları YOK → P05 `FLAG_MS`.
 * Hiçbiri yoksa `null` (dürüst tek satır). Hesap yok: ızgara sunucunun MIN…MAX'ı, ADIM aralığıyla (iOS `stride`).
 */
import { aralik as grafikAraligi } from '../../grafik/sunum';

type Sabitler = Readonly<Record<string, { deger: unknown } | undefined>>;

/** Kaydırıcının ızgarası (sunucu sabiti MIN…MAX, ADIM) + varsayılanın sırası. */
export type Izgara = { degerler: number[]; varsayilan: number; adim: number };
export type P11Kurulum = { stop: Izgara; araliklar: string[]; varsayilanIv: string; tpKat: number };
export type TpSlKip = { tur: 'p01'; izgara: Izgara } | { tur: 'p11'; kurulum: P11Kurulum } | { tur: 'p12' } | { tur: 'p05' };

/** Bu build'de oynanan kipler (R-1 P01 · R-2 P05). Öteki kipler seçilir ama START kapalı kalır, söz «güncelle». */
export const RN_OYNANAN_KIPLER: ReadonlySet<TpSlKip['tur']> = new Set(['p01', 'p05']);

const sayi = (s: Sabitler, ad: string): number | null => {
  const d = s[ad]?.deger;
  return typeof d === 'number' && Number.isFinite(d) ? d : null;
};
const metin = (s: Sabitler, ad: string): string | null => {
  const d = s[ad]?.deger;
  return typeof d === 'string' ? d : null;
};

/** iOS `stride(from: enAz, through: enCok + adim / 1000, by: adim)` (Swift kayan noktada `start + i * stride`). */
const izgara = (enAz: number, enCok: number, adim: number, varsayilan: number | null): Izgara | null => {
  const degerler: number[] = [];
  for (let i = 0; enAz + i * adim <= enCok + adim / 1000; i++) degerler.push(enAz + i * adim);
  if (degerler.length === 0) return null;
  const v = varsayilan === null ? -1 : degerler.findIndex(x => Math.abs(x - varsayilan) < adim / 1000);
  return { degerler, varsayilan: v < 0 ? 0 : v, adim };
};

/** iOS `p12YasakAdlar`: P12 kipi bu adlardan biri varken seçilmez (eski build P12'yi başka kiple çizmesin). */
export const P12_YASAK_ADLAR = ['TP_SL_MIN', 'TP_SL_MAX', 'TP_SL_ADIM', 'TP_SL_VARSAYILAN', 'FLAG_MS', 'STOP_MIN', 'STOP_MAX', 'STOP_ADIM', 'STOP_VARSAYILAN', 'IVLER'] as const;

export const p12Kipi = (s: Sabitler): boolean => {
  const sl = sayi(s, 'SL_ATR');
  const tp = sayi(s, 'TP_KAT');
  if (sl === null || sl <= 0 || tp === null || tp <= 0 || sayi(s, 'ELLE_KAPANIS') !== 1) return false;
  return !P12_YASAK_ADLAR.some(a => s[a] !== undefined);
};

export const kipSec = (s: Sabitler): TpSlKip | null => {
  const enAz = sayi(s, 'TP_SL_MIN');
  const enCok = sayi(s, 'TP_SL_MAX');
  const adim = sayi(s, 'TP_SL_ADIM');
  if (enAz !== null && enCok !== null && adim !== null && adim > 0 && enCok >= enAz) {
    const iz = izgara(enAz, enCok, adim, sayi(s, 'TP_SL_VARSAYILAN'));
    return iz ? { tur: 'p01', izgara: iz } : null;
  }
  const sMin = sayi(s, 'STOP_MIN');
  const sMax = sayi(s, 'STOP_MAX');
  const sAdim = sayi(s, 'STOP_ADIM');
  const tpKat = sayi(s, 'TP_KAT');
  const ivler = metin(s, 'IVLER');
  if (sMin !== null && sMax !== null && sAdim !== null && sAdim > 0 && sMax >= sMin && tpKat !== null && ivler !== null) {
    const iz = izgara(sMin, sMax, sAdim, sayi(s, 'STOP_VARSAYILAN'));
    // Mum listesi yalnız sunucunun dizesinden ("1m,15m"); grafiğin tanıdığı aralıklar kalır.
    const araliklar = ivler.split(',').map(x => x.trim()).filter(x => grafikAraligi(x) !== null);
    const iv = metin(s, 'IV');
    const varsayilanIv = iv !== null && araliklar.includes(iv) ? iv : araliklar[0];
    if (!iz || varsayilanIv === undefined) return null;
    return { tur: 'p11', kurulum: { stop: iz, araliklar, varsayilanIv, tpKat } };
  }
  if (p12Kipi(s)) return { tur: 'p12' };
  if (sayi(s, 'FLAG_MS') !== null) return { tur: 'p05' };
  return null;
};

/** Ders bu build'de oynanır mı (kalıp + kip): tp-sl-tur yalnız `RN_OYNANAN_KIPLER` kiplerinde. */
export const tpSlOynanirMi = (s: Sabitler): boolean => {
  const k = kipSec(s);
  return k !== null && RN_OYNANAN_KIPLER.has(k.tur);
};
