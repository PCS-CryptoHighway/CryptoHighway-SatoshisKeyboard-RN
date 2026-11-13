/**
 * TRAIN gösterim sözlüğü (Blok 519) — iOS `SKTrainZaman` · `SKTrainPara` ·
 * durum uzantıları (`SKTurDurumu.swift`, `SKDersKarti.swift`). Hesap YOK:
 * yalnız birim çevirisi (P1X → sanal $) ve sunucu alanının sözü.
 */
import type { SkRol } from '../../ekran/tema';
import { p1xIsaretli, p1xMetni, seciliParaDili } from '../../para/sanalDolar';
import { t, tf } from './dil';
import type { DersTuru, OyuncuDurumu, SeferDurumu, Sure, TurDurumu } from './tipler';
import { tpSlOynanirMi } from './kalip/tpSlTur/kip';
import { zamanaYaymaOynanirMi } from './kalip/zamanaYayma/kip';

/** Mum aralığı (KARAR 58 d): "15m" → EN `15M` · TR `15DK`. Tanınmayan biçim olduğu gibi. */
export const aralik = (a: string, dil = seciliParaDili()): string => {
  const m = /^(\d+)([smhd])$/.exec(a);
  if (!m) return a;
  const tr = dil === 'tr';
  const ek = { s: tr ? 'SN' : 'S', m: tr ? 'DK' : 'M', h: tr ? 'SA' : 'H', d: tr ? 'GÜN' : 'D' }[m[2] as 's' | 'm' | 'h' | 'd'];
  return m[1] + ek;
};

/** `$1,234.56` (TR `$1.234,56`). */
export const para = (p1x: number): string => p1xMetni(p1x, seciliParaDili());

/** PnL: `+$0.75` · `-$0.75` · sıfır İŞARETSİZ `$0.00` (iOS `SKSanalDolar.pnl`). */
export const pnl = (p1x: number): string => (p1x === 0 ? para(0) : p1xIsaretli(p1x, seciliParaDili()));

/** Para yönünün rolü (iOS `skParaYonRengi`: artı veri · eksi zarar · sıfır soluk) — `defter/sunum › yonRolu` ile aynı kural. */
export type YonRolu = 'veri' | 'zarar' | 'soluk';
/**
 * P1X PnL'in yön rolü — iOS `SKTrainPara.renk` (= `skParaYonRengi(dolar(p1x))`): metnin yönünden, sente yuvarlanınca sıfır
 * soluk (karne ORTALAMASI ondalıklı P1X taşır: 0,3 P1X «$0.00» basar, renk de soluk). `kazanc` değil `veri` (X173).
 */
export const pnlRolu = (p1x: number): YonRolu => (!/[1-9]/.test(para(Math.abs(p1x))) ? 'soluk' : p1x > 0 ? 'veri' : 'zarar');
/** BASILAN P1X PnL'in yönü (iOS `SKSanalDolar.yon(SKTrainPara.dolar(p1x))`, X198): −1 · 0 (sente sıfır «$0.00») · +1. */
export const pnlYonu = (p1x: number): -1 | 0 | 1 => { const r = pnlRolu(p1x); return r === 'soluk' ? 0 : r === 'veri' ? 1 : -1; };

export const turAdi = (tur: DersTuru): string =>
  tur === 'KARAR' ? t('sk.train.kart.tur.KARAR') : tur === 'ALGI' ? t('sk.train.kart.tur.ALGI') : tur === 'BILGI' ? t('sk.train.kart.tur.BILGI') : BILINMEYEN_SOZ;

/** `15DK MUM · 12 TUR` — süre yoksa `null` (sefer kalıpla biter, KARAR 39). */
export const sureMetni = (s: Sure | null): string | null =>
  s ? tf('sk.train.kart.sure', aralik(s.aralik), String(s.tur)) : null;

export const TUR_DURUM_ANAHTARI: Record<string, string> = {
  BEKLIYOR: 'sk.train.durum.bekliyor',
  ACIK: 'sk.train.durum.acik',
  KAPANDI: 'sk.train.durum.bitti',
  KACIRILDI_GECERLI: 'sk.train.durum.kacirildiGecerli',
  KACIRILDI_HATA: 'sk.train.durum.kacirildiHata',
  VOID: 'sk.train.durum.void',
  SURESI_DOLDU: 'sk.train.durum.suresiDoldu',
};
/** Tanınmayan ham değer soluk «—» (iOS I-P09c). */
export const BILINMEYEN_SOZ = '—';
const anahtarSozu = (tablo: Record<string, string>, d: string): string =>
  Object.prototype.hasOwnProperty.call(tablo, d) ? t(tablo[d]) : BILINMEYEN_SOZ;
export const turDurumSozu = (d: TurDurumu): string => anahtarSozu(TUR_DURUM_ANAHTARI, d);
/** Kaçırma ve VOID oyuncu hatası DEĞİL (KARAR 9b) → soluk, kırmızı değil. */
export const turDurumRolu = (d: TurDurumu): SkRol => (d === 'ACIK' ? 'vurgu' : d === 'BEKLIYOR' ? 'amber' : 'soluk');

const SEFER_DURUM_ANAHTARI: Record<string, string> = {
  ACIK: 'sk.train.durum.acik',
  BITTI: 'sk.train.durum.bitti',
  IFLAS: 'sk.train.durum.iflas',
  VOID: 'sk.train.durum.void',
  SURESI_DOLDU: 'sk.train.durum.suresiDoldu',
};
export const seferDurumSozu = (d: SeferDurumu): string => anahtarSozu(SEFER_DURUM_ANAHTARI, d);

/**
 * Bu build bu dersi oynayabilir mi (iOS `SKTrainKalip.oynanirMi`, I-P09c d1). Görünümü olmayan kalıpta
 * START rolündeki her tuş KAPALI: sunucuda oynanamayan sefer açılmaz, 14 gün asılı kalmaz. `kalip/kayit.tsx`
 * ile eşitliğini test sayar.
 */
export const RN_OYNANAN_KALIPLAR: ReadonlySet<string> = new Set(['tp-sl-tur', 'sinyal-seferi', 'cagri', 'bolge', 'zamana-yayma', 'likidite', 'tasfiye', 'rejim']);
export const oynanirMi = (k: string): boolean => RN_OYNANAN_KALIPLAR.has(k);
/**
 * Ders düzeyinde (R-1): kip ailesi olan kalıpta kip de yazılmış olmalı — `tp-sl-tur` yalnız `kip.ts RN_OYNANAN_KIPLER`
 * kiplerinde (bugün P01); kip yalnız ders sabitlerinden (KARAR 149). Liste kartı sabit taşımaz → kartta kalıp düzeyi
 * (`oynanirMi`); oynatıcının START'ı bunu sorar, P05/P11/P12 seferi açılmaz. `cagri` yalnız P03 (R-3, iOS
 * `SKKalipCagri.oynanirMi`: karar tuşları sabit GIR/BEKLE/GEC; kalıbı paylaşan başka ders bu build'de açılmaz). `zamana-yayma` yalnız P06 kipinde (R-5, `kalip/zamanaYayma/kip.ts`: kip sabitlerden; P14 kendi
 * dilimine dek açılmaz).
 */
export const cagriOynanirMi = (dersId: string | undefined): boolean => dersId === 'P03';
/** `bolge` yalnız P04 (R-4; Server'da bugün `bolge` kalıbında tek ders P04 — ölçüldü; yeni bir ders kendi dilimini bekler, sessiz açılmaz). */
export const bolgeOynanirMi = (dersId: string | undefined): boolean => dersId === 'P04';
export const dersOynanirMi = (d: { id?: string; kalip: string; sabitler: Readonly<Record<string, { deger: unknown } | undefined>> }): boolean =>
  oynanirMi(d.kalip) && (d.kalip !== 'tp-sl-tur' || tpSlOynanirMi(d.sabitler)) && (d.kalip !== 'cagri' || cagriOynanirMi(d.id))
  && (d.kalip !== 'bolge' || bolgeOynanirMi(d.id))
  && (d.kalip !== 'zamana-yayma' || zamanaYaymaOynanirMi(d.sabitler));
/** Kapalı tuşun tek sözü (Onay 217, iOS `SKTrainDurumSozu.guncelle`). */
export const guncelleSozu = (): string => t('sk.train.kart.guncelle');
export const seferDurumRolu = (d: SeferDurumu): SkRol => (d === 'ACIK' ? 'vurgu' : d === 'IFLAS' ? 'zarar' : 'soluk');

/** Oyuncu durumu tek söz; `devam` = açık sefer; `kilitli`nin sözü koşul satırıdır. */
export const oyuncuDurumSozu = (d: OyuncuDurumu): string | null =>
  d === 'acik' ? t('sk.train.durum.acik')
    : d === 'bitti' ? t('sk.train.durum.bitti')
    : d === 'devam' ? `${t('sk.train.etiket.sefer')} · ${t('sk.train.durum.acik')}`
    : null;

/** Kalan süre `MM:SS` / `H:MM:SS` (iOS `SKM3Bicim.sure`); geçmiş → `0:00`. */
export const kalanSure = (ms: number): string => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const sa = Math.floor(s / 3600);
  const dk = Math.floor((s % 3600) / 60);
  const sn = String(s % 60).padStart(2, '0');
  return sa > 0 ? `${sa}:${String(dk).padStart(2, '0')}:${sn}` : `${dk}:${sn}`;
};

/** ⓘ kimliği Server sayfasıyla (`train.ders.p01`); katalogda yoksa ⓘ çizilmez. */
export const dersBilgiKimligi = (id: string): string => `train.ders.${id.toLowerCase()}`;

export const SANAL_SATIRI = 'sk.train.kok.apple';
