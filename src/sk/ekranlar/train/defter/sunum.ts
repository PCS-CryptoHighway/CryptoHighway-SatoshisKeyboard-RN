/**
 * TRAIN · defterin SAF sunum katmanı (R-C) — iOS `SKDefterSunum` (Blok 534-d6 S) eşi.
 *
 * Turun defter satırlarını (başlık + rozet, P01 · P05 enter/pass/missed · P02 · P15 · P16 · P17), dolum ve
 * P08 funding satırını üreten her metin, sayı ve rol BURADA, React'sız yaşar; `TrainDefter.tsx` yalnız çizer
 * (kendi metni, sayı biçimi, rengi yok). Davranış iOS fikstürüne çivili: `tools/numbers/sk_defter_sunum_534_fikstur.json`
 * @ `SK_IOS_REF` (`git show`) → aynı parça tablosu EN + TR (`__tests__/defter.test.ts`).
 *
 * Sayılar sunucunun `sonuc`u; istemci hesaplamaz (KARAR 61). Parça rolü ADLA çıkar (plan §0.3); çizimin tek
 * tablosu `TrainDefter.tsx › ROL_RENGI` (iOS `SKTrainRolGorunumu`).
 */
import { p1xIsaretli, p1xMetni, isaretli as usdIsaretli, metin as usdMetin, seciliParaDili, type ParaDili } from '../../../para/sanalDolar';
import { carpanMetni, fiyatDolar, sayiDizesiMetni, sayiMetni, yuzdeEki, yuzdeSabit } from '../../../sayi/sayi';
import { buyukHarfDilde } from '../../../harf/harf';
import { cogulTf, t, tf } from '../dil';
import { BILINMEYEN_SOZ, TUR_DURUM_ANAHTARI, pnlYonu } from '../bicim';
import type { DersKalibi, Dolum, HamNesne, TurDurumu } from '../tipler';

// ── Çıktı ────────────────────────────────────────────────────────────────

/** Parçanın rolü — çizimin tek tablosu (`TrainDefter.tsx`). */
export type DefterRol = 'govde' | 'etiket' | 'veri' | 'zarar' | 'vurgu' | 'soluk' | 'amber';
export const DEFTER_ROLLERI: readonly DefterRol[] = ['govde', 'etiket', 'veri', 'zarar', 'vurgu', 'soluk', 'amber'];
/** Tek parça: metin + rol (+ rozet biçimi, sayısal kasa). */
export type DefterParca = { metin: string; rol: DefterRol; rozet?: true; sayisal?: true };
/** Satır: sol/sağ sütunlar (arada esnek boşluk) ya da kotasyon (etiket · değer). */
export type DefterSutunlari = { sol: DefterParca[]; sag: DefterParca[] };
export type DefterKotasyonu = { etiket: string; deger: string; rol: DefterRol };
export type DefterSatiri = DefterSutunlari | DefterKotasyonu;
export const kotasyonMu = (s: DefterSatiri): s is DefterKotasyonu => 'etiket' in s;

// ── Girdi ────────────────────────────────────────────────────────────────

/** Turun sunuma giren hâli — `Tur`un okunan alanları (Server `TurDtoSemasi`). */
export type DefterTurGirdisi = {
  sira: number;
  sembol: string;
  aralik: string;
  durum: TurDurumu;
  kalip: DersKalibi;
  netP1x: number | null;
  /** X28: turun ödediği ücret (VOID turda girişte ödenen); yoksa başlık «—». */
  ucretP1x?: number | null;
  karar: HamNesne;
  sonuc: HamNesne | null;
  /** Brif 549 (KARAR 145): sunucu turun seçimini yazmış mı (`gorunurDurum.secim` metin). */
  secimYazili?: boolean;
};
/**
 * Dersin süre sabitleri (iOS `SKDersOynatici`: `ders.sabitler["ROUND_MS"/"FLAG_MS"]?.deger.sayi`); sayı değilse `null` → o neden
 * çizilmez (uydurma süre yok).
 */
export const dersSureleri = (sabitler: Record<string, { deger: unknown }> | null | undefined): DefterSureleri => {
  const ms = (ad: string): number | null => {
    const v = sabitler?.[ad]?.deger;
    return typeof v === 'number' && Number.isFinite(v) ? v : null;
  };
  return { turSuresiMs: ms('ROUND_MS'), kararSuresiMs: ms('FLAG_MS') };
};
/** Ders sabitleri: `turSuresiMs` = ROUND_MS (`time` nedeni), `kararSuresiMs` = FLAG_MS (`expired`); yoksa o neden çizilmez. */
export type DefterSureleri = { turSuresiMs?: number | null; kararSuresiMs?: number | null };

// ── Ham JSON okuma ───────────────────────────────────────────────────────

const nesne = (v: unknown): HamNesne | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as HamNesne) : null);
const sayi = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const yazi = (v: unknown): string | null => (typeof v === 'string' ? v : null);

const parca = (metin: string, rol: DefterRol, sayisal = false): DefterParca => (sayisal ? { metin, rol, sayisal: true } : { metin, rol });
const rozet = (metin: string, rol: DefterRol): DefterParca => ({ metin, rol, rozet: true });

/** Para dili = kabuğun dili (`seciliParaDili`); sunum her çağrıda okur. */
const dil = (): ParaDili => seciliParaDili();
/** iOS `.buyukHarf(.dil)` — uygulama diliyle büyük harf (katalog metni uygulamanın dilinde). */
const buyuk = (s: string): string => buyukHarfDilde(s, dil());

// ── Kalıp tabloları ──────────────────────────────────────────────────────

/**
 * Kalıp oyuncuya para gösterir mi (dolum · ücret · net) — iOS `SKTrainKalip.paraliMi`. P09 rejim, P10 ikili,
 * P16 itki, P17 kabul-ret, P18 akış piyasayı okur, alım yok; bu build'in tanımadığı kalıp para göstermez.
 */
const PARALI: Readonly<Record<string, boolean>> = {
  'tp-sl-tur': true, 'sinyal-seferi': true, cagri: true, bolge: true, 'zamana-yayma': true, likidite: true,
  tasfiye: true, rejim: false, ikili: false, sikisma: true, itki: false, 'kabul-ret': false, akis: false,
};
export const paraliMi = (k: DersKalibi): boolean => Object.prototype.hasOwnProperty.call(PARALI, k) && PARALI[k] === true;
/** Defter kartı para kalıplarında + P16 itki · P17 kabul-ret (olay satırları); iOS `SKDersOynatici` `paraliMi || itki || kabulRet`. */
export const defterGosterilirMi = (k: DersKalibi): boolean => paraliMi(k) || k === 'itki' || k === 'kabul-ret';

/**
 * Durum rozeti rolü — TEK tablo (iOS `durumRolu`): açık vurgu · bekleyen amber (sunucu seçimi yazmışsa soluk,
 * KARAR 145) · biten soluk (kaçırma ve VOID oyuncu hatası değil, KARAR 9b).
 */
export const durumRolu = (d: TurDurumu, secimYazili = false): DefterRol =>
  d === 'ACIK' ? 'vurgu' : d === 'BEKLIYOR' ? (secimYazili ? 'soluk' : 'amber') : 'soluk';
/** `gorunurDurum.secim` metin → sunucu seçimi yazmış. */
export const secimYazili = (gorunur: HamNesne | null | undefined): boolean => typeof gorunur?.secim === 'string';
const durumSozu = (d: TurDurumu): string =>
  Object.prototype.hasOwnProperty.call(TUR_DURUM_ANAHTARI, d) ? t(TUR_DURUM_ANAHTARI[d]) : BILINMEYEN_SOZ;

/** Çıkış seviyesi → fiyat seviyesi rolü (iOS `SKTrainRolSunum.seviyeRolu`): TP amber · SL zarar; başka çıkış seviye değil. */
export const seviyeRolu = (cikis: string): DefterRol | null => (cikis === 'TP' ? 'amber' : cikis === 'SL' ? 'zarar' : null);

/** İşaretli $ yön rolü (iOS `SKSanalDolar.yon`): cent'e yuvarlanınca sıfır soluk. */
const sentSifir = (usd: number): boolean => !/[1-9]/.test(sayiMetni(Math.abs(usd), 'en', { min: 2, max: 2 }));
export const yonRolu = (usd: number): 'veri' | 'zarar' | 'soluk' => (sentSifir(usd) ? 'soluk' : usd > 0 ? 'veri' : 'zarar');
/** P1X tamsayısının yön rolü (100 P1X = $1; birim, hesap değil). */
const p1xRolu = (p1x: number): DefterRol => (p1x > 0 ? 'veri' : p1x < 0 ? 'zarar' : 'soluk');

// ── Sayı biçimleri (iOS SKSayi · SKSanalDolar · SKM3Bicim) ───────────────

const sabit = (n: number, h: number): string => sayiMetni(n, dil(), { min: h, max: h });
const isaretliSabit = (n: number, h: number): string => sayiMetni(n, dil(), { min: h, max: h }, true);
/** P1X PnL: `+$3.50` · `-$0.75` · sıfır işaretsiz `$0.00` (iOS `SKTrainPara.pnl`). */
const p1xPnl = (p1x: number): string => (p1x === 0 ? p1xMetni(0, dil()) : p1xIsaretli(p1x, dil()));
/** $ PnL (iOS `SKSanalDolar.pnl`): cent-sıfır işaretsiz. */
const usdPnl = (usd: number): string => (sentSifir(usd) ? usdMetin(usd, dil()) : usdIsaretli(usd, dil()));
/** Geçen süre, aşağı yuvarlı (iOS `SKM3Bicim.gecen`, pilot `mmss`): 12,3 sn → `0:12`; saat üstü `h:mm:ss`. */
export const gecen = (saniye: number): string => {
  const s = Math.max(0, Math.floor(saniye));
  const iki = (n: number) => String(n).padStart(2, '0');
  return s >= 3600 ? `${Math.floor(s / 3600)}:${iki(Math.floor((s % 3600) / 60))}:${iki(s % 60)}` : `${Math.floor(s / 60)}:${iki(s % 60)}`;
};
/** Tur sırası — tamsayı, gruplamasız. */
const turNumarasi = (sira: number): string => String(Math.round(sira));
const ok = (yon: number): string => (yon > 0 ? '▲' : '▼');

/** Mum aralığı (iOS `SKTrainZaman.aralik`, KARAR 58 d): `15m` → `15M` · `15DK`; yalnız `<sayı><s|m|h|d>` okunur. */
export const okunurAralik = (a: string): string | null => {
  const m = /^(\d+)([smhd])$/.exec(a);
  if (!m) return null;
  const tr = dil() === 'tr';
  const ek = { s: tr ? 'SN' : 'S', m: tr ? 'DK' : 'M', h: tr ? 'SA' : 'H', d: tr ? 'GÜN' : 'D' }[m[2] as 's' | 'm' | 'h' | 'd'];
  return String(Number(m[1])) + ek;
};
/** «BTCUSDT» → «BTC»: yalnız sondaki USDT düşer. */
export const kisaAd = (s: string): string => (s.endsWith('USDT') && s.length > 4 ? s.slice(0, -4) : s);
/**
 * Turun etiketi `sembol · aralık` (iOS `SKDefterSunum.etiket`, X133-b · I-P07b · I-P17b): kısa ad; aralık yalnız
 * okunabiliyorsa; likidite üç paritenin kısa adları, aralıksız; P17 yalnız sembol. Hiç parça yoksa `null`.
 */
export const turEtiketi = (kalip: DersKalibi, sembol: string, aralik: string): string | null => {
  const adlar = sembol.split(',').map(kisaAd).filter(Boolean);
  if (kalip === 'likidite') return adlar.length ? adlar.join(' · ') : null;
  const p = [adlar[0], kalip === 'kabul-ret' ? null : okunurAralik(aralik)].filter((x): x is string => !!x);
  return p.length ? p.join(' · ') : null;
};

// ── Tur ──────────────────────────────────────────────────────────────────

/** Turun bütün satırları (dolum ve funding hariç, KARAR 41). Sıra: başlık · P01 · P05 · P05 kaçırma · P02 · P15 · P16 · P17. */
export const defterTuru = (g: DefterTurGirdisi, sureler: DefterSureleri = {}): DefterSatiri[] => {
  const r = baslikRozeti(g);
  const satirlar: DefterSatiri[] = [baslik(g, r.parca)];
  satirlar.push(...p01Satirlari(g.sonuc), ...p05Satirlari(g.sonuc, sureler.turSuresiMs ?? null));
  satirlar.push(...p05KacirmaSatirlari(g.sonuc, sureler.kararSuresiMs ?? null, r.kacirma));
  if (g.kalip === 'sinyal-seferi') satirlar.push(...p02Satirlari(g.sonuc));
  if (g.kalip === 'sikisma') satirlar.push(...p15Satirlari(g.sonuc));
  if (g.kalip === 'itki') satirlar.push(...p16Satirlari(g.sonuc));
  if (g.kalip === 'kabul-ret') satirlar.push(...p17Satirlari(g.sonuc));
  return satirlar;
};

/** Başlık: `TUR n` gövde (sayısal) · `sembol · aralık` etiket · NET $ (işaret rengi) · rozet. */
const baslik = (g: DefterTurGirdisi, r: DefterParca): DefterSatiri => {
  const sag: DefterParca[] = [];
  // X28 (P03 + P15): GEÇ / işlemsiz turda net «—» · VOID turda girişte ödenen ücret `-$x`, yoksa «—» (ikisi sunucunun).
  const cagriSikisma = g.kalip === 'cagri' || g.kalip === 'sikisma';
  if (cagriSikisma && g.durum === 'VOID') {
    const u = g.ucretP1x ?? 0;
    sag.push(parca(u > 0 ? p1xPnl(-u) : '—', 'soluk', true));
  } else if (cagriSikisma && g.durum === 'KAPANDI' && nesne(g.sonuc)?.islem === false) {
    sag.push(parca('—', 'soluk', true));
  } else if (paraliMi(g.kalip) && g.netP1x !== null) {
    sag.push(parca(p1xPnl(g.netP1x), p1xRolu(g.netP1x), true));
  }
  sag.push(r);
  return {
    sol: [parca(`${t('sk.train.etiket.tur')} ${turNumarasi(g.sira)}`, 'govde', true), parca(turEtiketi(g.kalip, g.sembol, g.aralik) ?? '', 'etiket')],
    sag,
  };
};

/**
 * Tur başı rozeti — her dersin kendi pilot rozeti (Blok 534-d5 Z): P05 enter GREEN/RED · pass LET GO · missed
 * NO DECISION + kaçırma türü · P01 açık LOCKED / kapanan `{res} HIT` · P08 likide LIQUIDATED · gerisi durum rozeti.
 */
export const baslikRozeti = (g: DefterTurGirdisi): { parca: DefterParca; kacirma: DefterParca | null } => {
  const durumRozeti = rozet(durumSozu(g.durum), durumRolu(g.durum, g.secimYazili ?? false));
  const s = nesne(g.sonuc);
  const ders = yazi(s?.ders);
  const mode = yazi(s?.mode);
  if (ders === 'P05' && mode) {
    if (mode === 'enter' && g.durum === 'KAPANDI' && g.netP1x !== null)
      // X198: GREEN/RED basılan net'in yönünden (sente sıfır «$0.00» GREEN — pilot `net >= 0`; ham −1 P1X RED değil).
      return { parca: pnlYonu(g.netP1x) >= 0 ? rozet(t('sk.train.p05.yesil'), 'veri') : rozet(t('sk.train.p05.kirmizi'), 'zarar'), kacirma: null };
    if (mode === 'pass' && g.durum === 'KAPANDI') return { parca: rozet(buyuk(t('sk.train.p05.biraktin')), 'soluk'), kacirma: null };
    if (mode === 'missed' && (g.durum === 'KACIRILDI_HATA' || g.durum === 'KACIRILDI_GECERLI'))
      return { parca: rozet(t('sk.train.p05.kararYok'), 'soluk'), kacirma: durumRozeti };
  }
  const res = yazi(s?.res);
  if (ders === 'P01' && g.durum === 'KAPANDI' && (res === 'TP' || res === 'SL'))
    return { parca: rozet(tf('sk.train.p01.vurdu', res), seviyeRolu(res) ?? 'zarar'), kacirma: null };
  if (yazi(g.karar?.ders) === 'P01' && g.durum === 'ACIK') return { parca: rozet(t('sk.train.p01.kilitli'), 'veri'), kacirma: null };
  if (g.kalip === 'tasfiye' && g.durum === 'KAPANDI' && yazi(s?.kapanis) === 'tasfiye')
    return { parca: rozet(t('sk.m3.piyasa.pozisyon.likide'), 'zarar'), kacirma: null };
  return { parca: durumRozeti, kacirma: null };
};

/** P01 kapanan tur (P01-T024:694–697): TP/SL katları · R:R · çıkış | ATR $ (veri) · SÜRE (soluk; `sureS` yoksa «—»). */
const p01Satirlari = (sonuc: HamNesne | null): DefterSatiri[] => {
  const s = nesne(sonuc);
  const [a, b, rr, atr] = [s?.a, s?.b, s?.rrG, s?.atr].map(sayi);
  const res = yazi(s?.res);
  if (yazi(s?.ders) !== 'P01' || a === null || b === null || rr === null || res === null || atr === null) return [];
  const sure = sayi(s?.sureS);
  return [{
    sol: [parca(`TP/SL ${sabit(a, 2)}/${sabit(b, 2)}`, 'govde', true), parca(`R:R ${sabit(rr, 2)}`, 'govde', true), parca(res, seviyeRolu(res) ?? 'zarar')],
    sag: [parca(`ATR $${sabit(atr, 0)}`, 'veri', true), parca(`${t('sk.train.p01.sure')} ${sure === null ? '—' : gecen(sure)}`, 'soluk', true)],
  }];
};

/**
 * P05 kapanan tur (P05-T030:663–664 + kart :635 · :647 · :652 · :653 · :703): ok · GECİK. · mum · % · STOP · ATR $ |
 * enter NET R / pass bıraktın; altında neden, İŞARET ÖTESİ, enter BAŞA BAŞ HAREKETİ, pass BIRAKTIKTAN SONRA.
 */
const p05Satirlari = (sonuc: HamNesne | null, turSuresiMs: number | null): DefterSatiri[] => {
  const s = nesne(sonuc);
  const mode = yazi(s?.mode);
  const [delayS, delayC, stopATR, pastATR, atr, yon] = [s?.delayS, s?.delayC, s?.stopATR, s?.pastATR, s?.atr, s?.dir].map(sayi);
  if (yazi(s?.ders) !== 'P05' || (mode !== 'enter' && mode !== 'pass') || delayS === null || delayC === null || stopATR === null ||
    pastATR === null || atr === null || yon === null) return [];
  const mum = Math.trunc(delayC);
  const pct = sayi(s?.pct);
  const sol = [
    parca(ok(yon), 'govde'),
    parca(`${t('sk.train.p05.gecikmeKisa')} ${gecen(delayS)}`, 'govde', true),
    parca(cogulTf('sk.train.p05.mum', mum, sabit(mum, 0)), 'govde', true),
    parca(pct === null ? '—' : yuzdeEki(sabit(pct, 0), dil()), 'veri', true),
    parca(`STOP ${carpanMetni(stopATR, dil(), { min: 1, max: 1 })}`, 'govde', true),
    parca(`ATR $${sabit(atr, atr >= 100 ? 0 : 2)}`, 'veri', true),
  ];
  const R = sayi(s?.R);
  const sag = mode === 'pass'
    ? [parca(t('sk.train.p05.biraktin'), 'soluk')]
    : [parca(R === null ? '—' : `${isaretliSabit(R, 2)}R`, R === null ? 'soluk' : yonRolu(R), true)];
  const satirlar: DefterSatiri[] = [{ sol, sag }];
  const neden = nedenMetni(yazi(s?.reason), turSuresiMs, null);
  if (neden) satirlar.push(nedenSatiri(neden));
  satirlar.push({ etiket: t('sk.train.p05.isaretOtesi'), deger: `${carpanMetni(pastATR, dil(), { min: 1, max: 1 })} ATR`, rol: 'veri' });
  const bb = nesne(s?.basaBas);
  const [bd, bp] = [sayi(bb?.d), sayi(bb?.p)];
  if (mode === 'enter' && bd !== null && bp !== null)
    satirlar.push({ etiket: buyuk(t('sk.terminal.karne.basaBas')), deger: basaBasMetni(bd, bp, sayi(bb?.x)), rol: 'veri' });
  const [after, endATR] = [sayi(s?.after), sayi(s?.endATR)];
  if (mode === 'pass' && after !== null && endATR !== null)
    satirlar.push({
      etiket: t('sk.train.p05.birakSonrasi'),
      deger: `${t('sk.train.p05.enCok')} ${isaretliSabit(after, 2)} · ${t('sk.train.p05.son')} ${isaretliSabit(endATR, 2)}x ATR`,
      rol: 'govde',
    });
  return satirlar;
};

/** P05 kaçırılan tur (`missed`): ok (sunucunun `dir`i; yoksa çizilmez) · kaçırma türü rozeti (KARAR 42 d) · neden sağda. */
const p05KacirmaSatirlari = (sonuc: HamNesne | null, kararSuresiMs: number | null, kacirma: DefterParca | null): DefterSatiri[] => {
  const s = nesne(sonuc);
  if (yazi(s?.ders) !== 'P05' || yazi(s?.mode) !== 'missed') return [];
  const sol: DefterParca[] = [];
  const yon = sayi(s?.dir);
  if (yon !== null) sol.push(parca(ok(yon), 'govde'));
  if (kacirma) sol.push(kacirma);
  const neden = nedenMetni(yazi(s?.reason), null, kararSuresiMs);
  const sag = neden ? [parca(neden, 'etiket')] : [];
  return sol.length || sag.length ? [{ sol, sag }] : [];
};

/** P02 kapanan işlem (P02-T022:711–718): yön · risk % · ATR $ | neden (TP/SL seviye rolü, gerisi K/Z işareti) + BAŞA BAŞ. */
const p02Satirlari = (sonuc: HamNesne | null): DefterSatiri[] => {
  const s = nesne(sonuc);
  const yon = yazi(s?.yon);
  const [risk, atr, net] = [s?.riskYuzde, s?.atr, s?.netP1x].map(sayi);
  const neden = yazi(s?.neden);
  const bb = nesne(s?.basaBas);
  const [hareket, yuzde] = [sayi(bb?.hareket), sayi(bb?.yuzde)];
  if (yon === null || risk === null || atr === null || neden === null || net === null || hareket === null || yuzde === null) return [];
  const long = yon === 'LONG';
  return [
    {
      sol: [
        parca(long ? t('sk.terminal.long') : t('sk.terminal.short'), long ? 'veri' : 'zarar'),
        parca(yuzdeEki(sabit(risk, 1), dil()), 'govde', true),
        parca(`ATR $${sabit(atr, 0)}`, 'veri', true),
      ],
      sag: [parca(neden, seviyeRolu(neden) ?? p1xRolu(Math.trunc(net)))],
    },
    { etiket: buyuk(t('sk.terminal.karne.basaBas')), deger: basaBasMetni(hareket, yuzde, sayi(bb?.atrKati)), rol: 'veri' },
  ];
};

/** P15 «Last breaks» olay satırı (P15-T099 :813-816): ok · SEÇİM · AKIŞ · TUTTU / GERİ DÖNDÜ; seçimsiz satır gri. */
const p15Satirlari = (sonuc: HamNesne | null): DefterSatiri[] => {
  const s = nesne(sonuc);
  const yon = sayi(s?.yon);
  const secim = yazi(s?.secim);
  const tuttu = s?.tuttu;
  if (yon === null || secim === null || typeof tuttu !== 'boolean') return [];
  const gri = secim === 'YOK';
  const sinif = yazi(nesne(s?.akis)?.sinif) ?? 'part';
  const [akis, akisRol]: [string, DefterRol] =
    sinif === 'on' ? [t('sk.train.p15.akisKisa.on'), 'veri'] : sinif === 'off' ? [t('sk.train.p15.akisKisa.off'), 'soluk'] : [t('sk.train.p15.akisKisa.part'), 'govde'];
  const SECIM: Record<string, string> = { GIT: 'sk.train.p15.secimKisa.GIT', TERS: 'sk.train.p15.secimKisa.TERS', GEC: 'sk.train.p03.gec', YOK: 'sk.train.p03.secilmedi' };
  const secimSozu = Object.prototype.hasOwnProperty.call(SECIM, secim) ? t(SECIM[secim]) : '—';
  return [{
    sol: [
      parca(ok(yon), gri ? 'soluk' : 'govde'),
      parca(secimSozu, gri ? 'soluk' : 'govde'),
      parca(akis, gri ? 'soluk' : akisRol),
      parca(tuttu ? t('sk.train.p03.tuttu') : t('sk.train.p03.geriDondu'), gri ? 'soluk' : tuttu ? 'veri' : 'zarar'),
    ],
    sag: [],
  }];
};

/** P16 «Last impulses» olay satırı (P16-T106 :784-786): ok · SEÇİM · yol · İSABET / ISKA · karar mumu `j`. */
const p16Satirlari = (sonuc: HamNesne | null): DefterSatiri[] => {
  const s = nesne(sonuc);
  const yon = sayi(s?.yon);
  const secim = yazi(s?.secim);
  const yol = yazi(s?.yol);
  if (yon === null || secim === null || yol === null) return [];
  const gri = secim === 'YOK';
  const YOL: Record<string, string> = {
    DOGRUDAN: 'sk.train.p16.yolKisa.DOGRUDAN', GERI_TEST: 'sk.train.p16.yolKisa.GERI_TEST', DINLENME: 'sk.train.p16.yolKisa.DINLENME',
    BASARISIZ: 'sk.train.p16.yolKisa.BASARISIZ', KARARSIZ: 'sk.train.p09.durum.mixed', YOK: 'sk.train.p03.secilmedi',
  };
  const ad = (y: string) => (Object.prototype.hasOwnProperty.call(YOL, y) ? t(YOL[y]) : '—');
  const isabet = s?.isabet;
  const sonucParca = isabet === true ? parca(t('sk.train.p10.isabet'), gri ? 'soluk' : 'veri')
    : isabet === false ? parca(t('sk.train.p10.iska'), gri ? 'soluk' : 'zarar') : parca('—', 'soluk');
  const j = sayi(s?.j);
  const mum = yol !== 'KARARSIZ' && j !== null && j >= 1 ? sabit(j, 0) : '—';
  return [{
    sol: [parca(ok(yon), gri ? 'soluk' : 'govde'), parca(ad(secim), gri ? 'soluk' : 'govde'), parca(ad(yol), gri || yol === 'KARARSIZ' ? 'soluk' : 'govde'), sonucParca],
    sag: [parca(mum, 'soluk')],
  }];
};

/** P17 bölge satırları (`sonuc.bolgeKayitlari`, bölge başına): ad · okuma · sonuç | DOĞRU / YANLIŞ. Şekli tutmayan düşer. */
const p17Satirlari = (sonuc: HamNesne | null): DefterSatiri[] => {
  const bolgeler = nesne(sonuc)?.bolgeKayitlari;
  if (!Array.isArray(bolgeler)) return [];
  const OKUMA: Record<string, string> = { KABUL: 'sk.train.p17.okuma.KABUL', RET: 'sk.train.p17.okuma.RET' };
  const DURUM: Record<string, [string, DefterRol]> = {
    wait: ['sk.train.durum.bekliyor', 'soluk'], eval: ['sk.train.p04.durum.eval', 'amber'], held: ['sk.train.p17.durum.held', 'veri'],
    broken: ['sk.train.p17.durum.broken', 'zarar'], flat: ['sk.train.p04.durum.flat', 'soluk'], expired: ['sk.train.p04.durum.expired', 'soluk'],
  };
  return bolgeler.flatMap((z): DefterSatiri[] => {
    const o = nesne(z);
    const n = sayi(o?.n);
    const side = yazi(o?.side);
    const st = yazi(o?.st);
    if (n === null || side === null || st === null) return [];
    const okuma = yazi(o?.okuma);
    const [anahtar, rol] = Object.prototype.hasOwnProperty.call(DURUM, st) ? DURUM[st] : (['sk.train.p04.durum.void', 'soluk'] as [string, DefterRol]);
    const isaret = o?.dogru === true ? parca(t('sk.train.p09.dogru'), 'veri') : o?.dogru === false ? parca(t('sk.train.p09.yanlis'), 'zarar') : parca('—', 'soluk');
    return [{
      sol: [
        parca(side + turNumarasi(Math.trunc(n)), side === 'S' ? 'veri' : 'zarar'),
        parca(okuma && Object.prototype.hasOwnProperty.call(OKUMA, okuma) ? t(OKUMA[okuma]) : '—', 'soluk'),
        parca(t(anahtar), rol),
      ],
      sag: [isaret],
    }];
  });
};

// ── Turun kanıt satırları (iOS SKDolumSatiri · SKFundingSatiri) ──────────

/** Dolum: AL · `$81,108.11 × 0.0123` | ÜCRET · $0.10. Adet dizesi float'tan geçmez (KARAR 52 i). */
export const dolumSatiri = (d: Pick<Dolum, 'fiyat' | 'adet' | 'yon' | 'ucretP1x'>): DefterSutunlari => {
  const f = Number(d.fiyat);
  const yon = d.yon as string;
  return {
    sol: [
      yon === 'BUY' ? parca(t('sk.m3.piyasa.emir.al'), 'veri') : yon === 'SELL' ? parca(t('sk.m3.piyasa.emir.sat'), 'zarar') : parca('—', 'soluk'),
      parca(`${Number.isFinite(f) ? fiyatDolar(f, dil()) : d.fiyat} × ${sayiDizesiMetni(d.adet, dil())}`, 'govde', true),
    ],
    sag: [parca(tf('sk.train.etiket.ucret', p1xMetni(d.ucretP1x, dil())), 'etiket', true)],
  };
};

/**
 * Fonlama oranı bir orandır; yüzde onun birimidir (iOS `oran * 100` → `SKSanalDolar.yuzde`), para değil — `nobet.sh`
 * hesap taramasının tek adlı istisnası (`oranYuzdesi`). Tek ev: P06 ders `FEE` etiketi de bunu okur (R-5, iOS `SKSayi.bps`).
 */
export const oranYuzdesi = (oran: number): number => oran * 100;
/**
 * P08 funding (KARAR 41): ücret değil, dolum değil — `sonuc.funding.satirlar[{anMs, oran, tutarP1x}]`; tutar ve işaret
 * sunucunun. FUNDING · HH:MM UTC · ±0.01% | ±$x.
 */
export const fundingSatirlari = (sonuc: HamNesne | null): DefterSutunlari[] => {
  const satirlar = nesne(nesne(sonuc)?.funding)?.satirlar;
  if (!Array.isArray(satirlar)) return [];
  return satirlar.flatMap((x): DefterSutunlari[] => {
    const o = nesne(x);
    if (!o) return [];
    const an = sayi(o.anMs);
    const oran = sayi(o.oran);
    const tutar = Number.isSafeInteger(o.tutarP1x) ? (o.tutarP1x as number) : null;
    const sol = [parca(t('sk.train.etiket.funding'), 'etiket')];
    if (an !== null) sol.push(parca(`${new Date(an).toISOString().slice(11, 16)} UTC`, 'etiket', true));
    if (oran !== null) sol.push(parca(yuzdeSabit(oranYuzdesi(oran), dil(), 2, true), 'etiket', true));
    return [{ sol, sag: tutar === null ? [] : [parca(p1xPnl(tutar), p1xRolu(tutar), true)] }];
  });
};

// ── Ortak ────────────────────────────────────────────────────────────────

/** Neden satırı — pilot `.lab` (büyük harf, soluk, sağa yaslı). */
const nedenSatiri = (metin: string): DefterSatiri => ({ sol: [], sag: [parca(metin, 'etiket')] });

/** Pilot `sebep(r)` (P05-T030:625): `time` ROUND_MS, `expired` FLAG_MS (ms → sn floor; sabit yoksa satır yok); ham değer basılmaz. */
const nedenMetni = (neden: string | null, turSuresiMs: number | null, kararSuresiMs: number | null): string | null => {
  switch (neden) {
    case 'target':
    case 'stop':
    case 'back':
      return buyuk(t(`sk.train.p05.sebep.${neden}`));
    case 'time':
      return turSuresiMs === null ? null : buyuk(tf('sk.train.p05.sebep.time', gecen(turSuresiMs / 1000)));
    case 'expired':
      return kararSuresiMs === null ? null : buyuk(tf('sk.train.p05.sebep.expired', gecen(kararSuresiMs / 1000)));
    default:
      return null;
  }
};

/** Pilot P05-T030:652 `+$d · p% · x ATR` (ATR yoksa iki parça); P02 aynı biçim. Yüzde PnL'in değil, hareketin. */
export const basaBasMetni = (d: number, p: number, x: number | null): string => {
  const parcalar = [usdPnl(d), yuzdeEki(sabit(p, 2), dil())];
  if (x !== null) parcalar.push(`${carpanMetni(x, dil())} ATR`);
  return parcalar.join(' · ');
};
