/**
 * TRAIN · kalıp `itki` (P16 «Impulse: four paths») saf katmanı (R-16, React'sız) — iOS eşleri: `SKP16Parcalari` ›
 * `SKP16Sunum` (`P16-SAF` bloğu + söz uzantısı) ve `SKP16Karnesi` › `SKP16KarneSunum` (`P16K-SAF`). Pilot
 * `P16-T106-itki-dort-yol.html`. Web ikizi W-16 (ayrı oturum; kaynak iOS).
 *
 * HESAP YOK (KARAR 61 · T1): aralık birimi, fiyat, ortalama hacim, «bu mum» ölçüsü, son itkiler, yol, isabet, j, mum sayısı,
 * kayıt beklemesi, karne sayıları ve piyasa payları sunucunun (`p16Izleme` · `gorunurDurum` · `sonuc` · karne · önizleme).
 * İstemci biçimler, sıralar (son itkiler en yeni üstte) ve rol seçer. **HESAP İSTİSNASI (iOS başlığıyla aynı, pilot :713-715
 * «✓»):** bu mum satırının ✓'i = sunucunun ölçüsü ≥ dersin eşik sabiti (`RANGE_K` · `VOL_K` kesin > · `BODY_MIN`); yalnız
 * gösterim, çağrı/puan kararına girmez. PAY sütunu sunucunun 0–1 oranı → % (`payMetni`, tek birim çevirisi; `oranYuzdesi`).
 */
import { carpanMetni, farkDolar, fiyatDolar, sayiMetni, seciliParaDili, yuzdeSabit } from '../../../../sayi/sayi';
import type { SkRol } from '../../../../ekran/tema';
import { t, tf } from '../../dil';
import { kisaAd, oranYuzdesi } from '../../defter/sunum';
import type { ItkiOlcu, ItkiSatiri, P16IzlemeSatiri } from '../../sozlesme/sunucu';

export const BOS = '—';
const dil = seciliParaDili;
export const tam = (n: number): string => sayiMetni(n, dil(), { min: 0, max: 0 });

/** Server `ITKI_YOLLARI` sırası (pilot :344-347). */
export const YOLLAR = ['DOGRUDAN', 'GERI_TEST', 'DINLENME', 'BASARISIZ'] as const;
export type Yol = (typeof YOLLAR)[number];

// ── Biçim (iOS `SKP16Sunum`) ────────────────────────────────────────────────

/** Yön oku (pilot `dirL`): pozitif ↑ · negatif ↓ · 0 "". */
export const ok = (yon: number): string => (yon > 0 ? '↑' : yon < 0 ? '↓' : '');
/** Kat (pilot `xK`, KARAR 62 c): iki hane + ASCII `x` — EN `1.53x` · TR `1,53x`. */
export const kat = (x: number): string => carpanMetni(x, dil(), { min: 2, max: 2 });
/** Gövde yüzdesi (sunucu 0–100): EN `71%` · TR `%71`. */
export const govde = (p: number): string => (Number.isFinite(p) ? yuzdeSabit(p, dil(), 0) : BOS);
/** «n/m». */
export const sayac = (n: number, m: number): string => `${tam(n)}/${tam(m)}`;
/** Sunucunun anı (ms) → cihaz saatiyle `HH:mm` (iOS `SKP09Sunum.saat`, en_US_POSIX). */
export const saat = (ms: number): string =>
  new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(ms));

// ── Ekran kipi (pilot renderK2 :711) ───────────────────────────────────────

export type Kip = 'cevrimdisi' | 'isinma' | 'bekleme' | 'cagri';
/** Okuma düştüyse ÇEVRİMDIŞI; açık çağrı varsa çağrı; izleme null → ÇEVRİMDIŞI; seçili sembolün satırı yoksa ısınma. */
export const kipSec = (o: { okumaDustu: boolean; izlemeVar: boolean; seciliSatirVar: boolean; cagriVar: boolean }): Kip => {
  if (o.okumaDustu) return 'cevrimdisi';
  if (o.cagriVar) return 'cagri';
  if (!o.izlemeVar) return 'cevrimdisi';
  return o.seciliSatirVar ? 'bekleme' : 'isinma';
};

// ── Sekme (pilot :698-705) ─────────────────────────────────────────────────

export type Kart = { sembol: string; yon: number; secim: string | null; mumSayisi: number; kayitBekleniyor: boolean };
export type Sekme =
  | { tur: 'itki'; ok: string }
  | { tur: 'mum'; sayac: string }
  | { tur: 'kayit'; sayac: string }
  | { tur: 'olcu'; metin: string }
  | { tur: 'yok' };

export const sekme = (sembol: string, kartlar: readonly Kart[], buMum: ItkiOlcu | null, m: number): Sekme => {
  const benim = kartlar.filter(k => k.sembol === sembol);
  const c = benim.find(k => k.secim === null);
  if (c) return { tur: 'itki', ok: ok(c.yon) };
  const p = benim[0];
  if (p) {
    const s = sayac(Math.min(p.mumSayisi, m), m);
    return p.kayitBekleniyor ? { tur: 'kayit', sayac: s } : { tur: 'mum', sayac: s };
  }
  if (buMum) return { tur: 'olcu', metin: `${kat(buMum.aralikBirim)} · ${govde(buMum.govdeYuzdesi)}` };
  return { tur: 'yok' };
};
/** P03 sekme rolüyle aynı: karar / puan / kayıt amber · ölçü veri · yok soluk. */
export const sekmeRolu = (s: Sekme): SkRol => (s.tur === 'olcu' ? 'veri' : s.tur === 'yok' ? 'soluk' : 'amber');
export const sekmeSozu = (s: Sekme): string => {
  switch (s.tur) {
    case 'itki': return tf('sk.train.p16.itki', s.ok);
    case 'mum': return tf('sk.train.p16.mum', s.sayac);
    case 'kayit': return tf('sk.train.p15.sekme.kayit', s.sayac);
    case 'olcu': return s.metin;
    case 'yok': return BOS;
  }
};

// ── Üçlü (pilot :124-128) ──────────────────────────────────────────────────

export type UcluKolon = { etiket: string; deger: string | null; rol: SkRol };
/** RANGE UNIT (veri, fiyatın hanesiyle) · PRICE · AVG VOLUME (veri, 0…2 hane); satır yoksa «—». */
export const uclu = (s: P16IzlemeSatiri | null): UcluKolon[] => [
  { etiket: t('sk.train.p16.aralikBirim'), deger: s ? farkDolar(s.aralikBirim, s.fiyat, dil()) : null, rol: 'veri' },
  { etiket: t('sk.train.p15.fiyat'), deger: s ? fiyatDolar(s.fiyat, dil()) : null, rol: 'metin' },
  { etiket: t('sk.train.p16.ortHacim'), deger: s ? sayiMetni(s.ortHacim, dil(), { min: 0, max: 2 }) : null, rol: 'veri' },
];

// ── Bu mum (pilot :713-715) ────────────────────────────────────────────────

export type OlcuSatirlari = { aralik: string; hacim: string; govde: string; aralikTik: boolean; hacimTik: boolean; govdeTik: boolean };
/** Ölçü yoksa «—»; ✓ = sunucunun ölçüsü dersin eşiğini geçti (HESAP İSTİSNASI, başlıkta) — eşik sabiti yoksa ✓ yok. */
export const olcuSatirlari = (o: ItkiOlcu | null, rangeK: number | null, volK: number | null, bodyMin: number | null): OlcuSatirlari => {
  if (!o) return { aralik: BOS, hacim: BOS, govde: BOS, aralikTik: false, hacimTik: false, govdeTik: false };
  return {
    aralik: kat(o.aralikBirim), hacim: kat(o.hacimKati), govde: govde(o.govdeYuzdesi),
    aralikTik: rangeK !== null && o.aralikBirim >= rangeK,
    hacimTik: volK !== null && o.hacimKati > volK,
    govdeTik: bodyMin !== null && o.govdeYuzdesi >= oranYuzdesi(bodyMin),
  };
};
/** Çağrı kartının üç ölçüsü (✓'siz, pilot :672). */
export const cagriOlculeri = (o: ItkiOlcu): OlcuSatirlari => ({ ...olcuSatirlari(o, null, null, null) });

// ── Son itkiler (pilot :719-725) ───────────────────────────────────────────

export type Itki = { sembol: string; mumMs: number; yon: number; yol: string | null; cagri: boolean; j: number | null };
export const itkiOku = (s: ItkiSatiri): Itki => ({
  sembol: kisaAd(s.sembol), mumMs: s.mumMs, yon: s.yon, yol: yolKodu(s.yol), cagri: s.cagri, j: s.j,
});
/** Üç sembolün son itkileri tek listede, en yeni üstte, en çok 3. */
export const sonItkiler = (satirlar: readonly (readonly Itki[])[]): Itki[] =>
  satirlar.flat().slice().sort((a, b) => b.mumMs - a.mumMs).slice(0, 3);
/** YOL sütun rolü: çağrısız itki soluk (defter «grey = no call»), yol bekleyen soluk. */
export const itkiRolu = (i: Itki): SkRol => (i.cagri && i.yol !== null ? 'metin' : 'soluk');
/** «CANDLE» hücresi: sunucunun `j`'si; yoksa «—» (istemci türetmez). */
export const mumHucresi = (i: Itki): string => (i.j === null ? BOS : tam(i.j));

// ── Sayaç (pilot :675-676) ─────────────────────────────────────────────────

/** Kalan ÷ dersin `CALL_S`'i, saniye yukarı yuvarlı, 0…1; veri yoksa `null`. */
export const sayacOrani = (kalanSn: number | null, cagriSn: number | null): number | null => {
  if (kalanSn === null || cagriSn === null || !(cagriSn > 0) || !Number.isFinite(kalanSn)) return null;
  return Math.min(1, Math.max(0, Math.ceil(kalanSn)) / cagriSn);
};

// ── Yol sözleri ────────────────────────────────────────────────────────────

const YOL_KODLARI = ['DOGRUDAN', 'GERI_TEST', 'DINLENME', 'BASARISIZ', 'KARARSIZ', 'YOK'];
/** Sunucunun yol kodu; tanınmayan `null`. */
export const yolKodu = (k: string | null | undefined): string | null => (k && YOL_KODLARI.includes(k) ? k : null);
/** Kısa söz (Server `p16.yolKisa.<yol>`; KARARSIZ `p09.durum.mixed`, YOK `p03.secilmedi` — ortak rol sözleri). */
export const yolKisa = (kod: string | null | undefined): string => {
  const k = yolKodu(kod);
  if (k === null) return BOS;
  if (k === 'KARARSIZ') return t('sk.train.p09.durum.mixed');
  if (k === 'YOK') return t('sk.train.p03.secilmedi');
  return t(`sk.train.p16.yolKisa.${k}`);
};
/** Tuş metni (Server `p16.yol.<yol>`). */
export const yolTam = (k: Yol): string => t(`sk.train.p16.yol.${k}`);
export const sectin = (secim: string): string => tf('sk.train.p15.sectin', yolKisa(secim));

// ── Tuş rolü (pilot :677-679) ──────────────────────────────────────────────

export type TusRolu = 'secilebilir' | 'secildi' | 'dogru' | 'secildiVeDogru' | 'soluk';
export const tusRolu = (yol: string, secim: string | null, sonucYol: string | null): TusRolu => {
  if (secim === null) return 'secilebilir';
  const secildi = secim === yol;
  const dogru = sonucYol === yol;
  if (secildi && dogru) return 'secildiVeDogru';
  if (secildi) return 'secildi';
  if (dogru) return 'dogru';
  return 'soluk';
};
export const tusRengi = (r: TusRolu): SkRol => (r === 'secilebilir' || r === 'secildi' ? 'vurgu' : r === 'soluk' ? 'soluk' : 'veri');

// ── Alt satır (pilot :680-686) ─────────────────────────────────────────────

export type Alt =
  | { tur: 'talimat' }
  | { tur: 'secimsiz' }
  | { tur: 'void'; sebep: string | null }
  | { tur: 'kayit'; secim: string }
  | { tur: 'puan'; secim: string; mum: number }
  | { tur: 'kararsiz'; secim: string }
  | { tur: 'yol'; secim: string; yol: string; isabet: boolean | null };
const voidSebebi = (s: string | null): string | null => (s === 'offline' || s === 'nodata' ? s : null);

export const alt = (o: { secim: string | null; voidMu: boolean; voidSebep: string | null; sonucYol: string | null; isabet: boolean | null; mumSayisi: number; kayitBekleniyor: boolean }): Alt => {
  if (o.voidMu) return { tur: 'void', sebep: voidSebebi(o.voidSebep) };
  if (o.secim === null) return { tur: 'talimat' };
  if (o.secim === 'YOK') return { tur: 'secimsiz' };
  if (o.sonucYol !== null) return o.sonucYol === 'KARARSIZ' ? { tur: 'kararsiz', secim: o.secim } : { tur: 'yol', secim: o.secim, yol: o.sonucYol, isabet: o.isabet };
  return o.kayitBekleniyor ? { tur: 'kayit', secim: o.secim } : { tur: 'puan', secim: o.secim, mum: o.mumSayisi };
};
/** Talimat soluk · İSABET veri · ISKA zarar · öteki soluk (KARARSIZ/VOID yargısız, KARAR 10). */
export const altRolu = (a: Alt): SkRol => (a.tur === 'yol' && a.isabet !== null ? (a.isabet ? 'veri' : 'zarar') : 'soluk');
export const altSozu = (a: Alt, m: number): string => {
  switch (a.tur) {
    case 'talimat': return t('sk.train.p16.secTalimat');
    case 'secimsiz': return t('sk.train.p16.secimsiz');
    case 'void': return a.sebep === 'offline' ? t('sk.train.p16.void.offline') : a.sebep === 'nodata' ? t('sk.train.p16.void.nodata') : 'VOID';
    case 'kayit': return `${sectin(a.secim)} · ${t('sk.train.p16.durum.kayit')}`;
    case 'puan': return `${sectin(a.secim)} · ${tf('sk.train.p16.durum.puan', sayac(a.mum, m))}`;
    case 'kararsiz': return `${sectin(a.secim)} · ${t('sk.train.p16.durum.kararsiz')}`;
    case 'yol': {
      const h = a.isabet === null ? null : a.isabet ? t('sk.train.p10.isabet') : t('sk.train.p10.iska');
      return [sectin(a.secim), tf('sk.train.p16.durum.yol', yolKisa(a.yol)), h].filter((x): x is string => x !== null).join(' · ');
    }
  }
};

// ── Kapanış satırı `c-kap` (pilot kapTxt :645-651) ──────────────────────────

export type Kap =
  | { tur: 'kapanis' }
  | { tur: 'void'; sebep: string | null }
  | { tur: 'kayit' }
  | { tur: 'okunuyor'; mum: number }
  | { tur: 'kararsiz' }
  | { tur: 'karar'; j: number | null };
export const kap = (o: { secim: string | null; voidMu: boolean; voidSebep: string | null; sonucYol: string | null; j: number | null; mumSayisi: number; kayitBekleniyor: boolean; m: number }): Kap => {
  if (o.secim === null) return { tur: 'kapanis' };
  if (o.voidMu) return { tur: 'void', sebep: voidSebebi(o.voidSebep) };
  if (o.sonucYol !== null) return o.sonucYol === 'KARARSIZ' ? { tur: 'kararsiz' } : { tur: 'karar', j: o.j };
  if (o.kayitBekleniyor) return { tur: 'kayit' };
  return { tur: 'okunuyor', mum: Math.min(Math.max(o.mumSayisi, 0) + 1, Math.max(o.m, 1)) };
};
export const kapSozu = (k: Kap, m: number): string => {
  switch (k.tur) {
    case 'kapanis': return tf('sk.train.p16.kapanisNotu', tam(m));
    case 'void': return altSozu({ tur: 'void', sebep: k.sebep }, m);
    case 'kayit': return t('sk.train.p16.kayitBorsa');
    case 'okunuyor': return tf('sk.train.p16.okunuyor', tam(k.mum), tam(m));
    case 'kararsiz': return tf('sk.train.p16.kararYok', tam(m));
    case 'karar': return tf('sk.train.p16.kararMumu', k.j === null ? BOS : tam(k.j));
  }
};

// ── Çağrı satırı (pilot :668-669 · `c-satir`) ───────────────────────────────

/** Aralık sırası: yukarı itkide alt–üst, aşağı itkide üst–alt. */
export const aralikSirasi = (yon: number, alt0: number, ust: number): [number, number] => (yon > 0 ? [alt0, ust] : [ust, alt0]);
/** Server `p16.cagri.satir`: itki mumunun saati · kapanış · aralık (sunucunun `tur.karar`ı); fiyat eksikse «—». */
export const cagriSatiri = (o: { itkiMumMs: number; yon: number; kapanis: number | null; alt: number | null; ust: number | null }): string => {
  const px = (x: number | null) => (x === null ? BOS : fiyatDolar(x, dil()));
  const [a, b] = o.alt !== null && o.ust !== null ? aralikSirasi(o.yon, o.alt, o.ust) : [o.alt, o.ust];
  return tf('sk.train.p16.cagri.satir', saat(o.itkiMumMs), px(o.kapanis), px(a), px(b));
};

// ── Karne · kare 4–5 (iOS `SKP16KarneSunum`) ─────────────────────────────────

export type KRol = 'metin' | 'soluk' | 'veri' | 'kazanc' | 'zarar' | 'vurgu';
export type Hucre = { metin: string; rol: KRol };
export type KSatir = { etiket: string; deger: Hucre; genis?: boolean };
export const BOS_HUCRE: Hucre = { metin: BOS, rol: 'soluk' };
type Nesne = Record<string, unknown>;
const nesne = (v: unknown): Nesne => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Nesne) : {});
/** Sunucunun negatif olmayan tamsayısı; değilse `null` (uydurma 0 yok). */
const tamsayi = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : null);
const metin = (v: unknown): string | null => (typeof v === 'string' ? v : null);

export const SECIM_SIRASI = ['DOGRUDAN', 'GERI_TEST', 'DINLENME', 'BASARISIZ', 'YOK'] as const;
export const PIYASA_SIRASI = ['DOGRUDAN', 'GERI_TEST', 'DINLENME', 'BASARISIZ', 'KARARSIZ'] as const;

export type Kare4 = {
  cagriBaslik: string;
  turRozeti: string;
  secimSutunlari: string[];
  secimSatirlari: Hucre[][];
  ozet: KSatir[];
  dipnotlar: string[];
  piyasaBaslik: string;
  piyasaRozeti: string;
  piyasaSutunlari: string[];
  piyasaSatirlari: Hucre[][];
};
export type Kare5 = { bitti: boolean; baslik: string; uclu: KSatir[]; turKarnesiBaslik: string; karne: KSatir[]; bos: string | null };

/** PAY: sunucunun 0–1 oranı → % (0 hane); yoksa ya da aralık dışıysa «—». Tek birim çevirisi (`oranYuzdesi`). */
export const payMetni = (v: unknown): Hucre =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1 ? { metin: yuzdeSabit(oranYuzdesi(v), dil(), 0), rol: 'soluk' } : BOS_HUCRE;
/** İSABET `h/s`: hiç puanlanan yoksa «—». */
export const isabetOrani = (k: Nesne): Hucre => {
  const s = tamsayi(k.puanlanan);
  const h = tamsayi(k.isabet);
  return s !== null && s > 0 && h !== null ? { metin: `${tam(h)}/${tam(s)}`, rol: 'metin' } : BOS_HUCRE;
};

/** Kare 4. `piyasa` = önizlemenin piyasa alanları (yalnız açık seferde); `turYeri` sunucunun son tur yeri; `turBoyu` = `ROUND`. */
export const kare4 = (k: Nesne, piyasa: Nesne | null, turYeri: { turNo: number; yer: number } | null, turBoyu: number | null, voidSebepleri: readonly string[] | null): Kare4 => {
  const secim = nesne(k.secim);
  const secimSatirlari = SECIM_SIRASI.map((y): Hucre[] => {
    const s = nesne(secim[y]);
    const ad: Hucre = { metin: yolKisa(y), rol: y === 'YOK' ? 'soluk' : 'metin' };
    const n = tamsayi(s.n);
    if (n === null || n <= 0) return [ad, BOS_HUCRE, BOS_HUCRE, BOS_HUCRE];
    if (y === 'YOK') return [ad, { metin: tam(n), rol: 'soluk' }, BOS_HUCRE, BOS_HUCRE];
    const is = tamsayi(s.isabet);
    const isk = tamsayi(s.iska);
    return [ad, { metin: tam(n), rol: 'metin' }, is === null ? BOS_HUCRE : { metin: tam(is), rol: 'veri' }, isk === null ? BOS_HUCRE : { metin: tam(isk), rol: 'zarar' }];
  });
  const voidN = tamsayi(nesne(k.void).n);
  const dipnotlar: string[] = [];
  if (voidSebepleri && (voidN ?? 0) > 0) {
    if (voidSebepleri.some(s => s !== 'offline' && s !== 'closed')) dipnotlar.push(t('sk.train.p16.void.nodata'));
    if (voidSebepleri.includes('offline')) dipnotlar.push(t('sk.train.p16.void.offline'));
  }
  if ((tamsayi(nesne(secim.YOK).n) ?? 0) > 0) dipnotlar.push(t('sk.train.p15.griSatir'));
  const turRozeti = turYeri && turBoyu !== null ? tf('sk.train.p15.tur', tam(turYeri.turNo), tam(turYeri.yer), tam(turBoyu)) : BOS;
  const piyasaSatirlari = PIYASA_SIRASI.map((y): Hucre[] => {
    const ad: Hucre = { metin: yolKisa(y), rol: y === 'KARARSIZ' ? 'soluk' : 'metin' };
    const n = piyasa ? tamsayi(piyasa[y]) : null;
    if (n === null) return [ad, BOS_HUCRE, BOS_HUCRE];
    return [ad, { metin: tam(n), rol: 'metin' }, payMetni(nesne(piyasa!.piyasaPayi)[y])];
  });
  const toplam = piyasa ? tamsayi(piyasa.piyasaToplam) : null;
  return {
    cagriBaslik: t('sk.train.p16.defter.cagri'),
    turRozeti,
    secimSutunlari: [t('sk.train.ikiplan.secimin'), 'N', t('sk.train.p10.isabet'), t('sk.train.p10.iska')],
    secimSatirlari,
    ozet: [
      { etiket: t('sk.train.p10.isabetOrani'), deger: isabetOrani(k) },
      { etiket: t('sk.train.durum.void'), deger: voidN !== null && voidN > 0 ? { metin: tam(voidN), rol: 'soluk' } : BOS_HUCRE },
    ],
    dipnotlar,
    piyasaBaslik: t('sk.train.p16.defter.piyasa'),
    piyasaRozeti: toplam === null ? BOS : `${tam(toplam)} · ${t('sk.train.p16.ucCoin')}`,
    piyasaSutunlari: [t('sk.train.p16.tablo.yol'), 'N', t('sk.train.p16.tablo.pay')],
    piyasaSatirlari,
  };
};

/** Kare 5: değerler yalnız biten seferde (sunucunun `kazandi`ı dolu); sürerken hepsi «—» + `p16.karne.bos`. */
export const kare5 = (k: Nesne): Kare5 => {
  const kazandi = typeof k.kazandi === 'boolean' ? k.kazandi : null;
  const puanlanan = tamsayi(k.puanlanan);
  const isabet = tamsayi(k.isabet);
  const tembel = nesne(k.tembel);
  const tembelYol = metin(tembel.yol);
  const tembelIsabet = tamsayi(tembel.isabet);
  const bitti = kazandi !== null && puanlanan !== null && isabet !== null;
  const say = (x: number | null, r: KRol): Hucre => (bitti && x !== null ? { metin: tam(x), rol: r } : BOS_HUCRE);
  const tembelSecim: Hucre = bitti && tembelYol !== null && tembelIsabet !== null && puanlanan !== null
    ? { metin: `${yolKisa(tembelYol)} · ${tam(tembelIsabet)}/${tam(puanlanan)}`, rol: 'soluk' }
    : BOS_HUCRE;
  const kazandiHucre: Hucre = !bitti || kazandi === null ? BOS_HUCRE
    : kazandi ? { metin: t('sk.train.p10.karne.evet'), rol: 'kazanc' } : { metin: t('sk.train.p10.karne.hayir'), rol: 'zarar' };
  return {
    bitti,
    baslik: t('sk.train.p16.karne.baslik'),
    uclu: [
      { etiket: t('sk.train.p10.karne.puanlanan'), deger: say(puanlanan, 'metin') },
      // Renk = doğruluk (P09 AÇIK-2 · P10 emsali): isabet yoksa kazanç rengi yok.
      { etiket: t('sk.train.p10.karne.isabetin'), deger: say(isabet, (isabet ?? 0) > 0 ? 'kazanc' : 'metin') },
      { etiket: t('sk.train.p10.karne.tembel'), deger: say(tembelIsabet, 'vurgu') },
    ],
    turKarnesiBaslik: t('sk.train.p10.karne.baslik'),
    karne: [
      { etiket: t('sk.train.p10.isabetOrani'), deger: bitti ? isabetOrani(k) : BOS_HUCRE },
      { etiket: t('sk.train.p16.karne.tembelSecim'), deger: tembelSecim },
      { etiket: t('sk.train.p09.durum.mixed'), deger: say(tamsayi(k.kararsiz), 'soluk') },
      { etiket: t('sk.train.p10.karne.kazandi'), deger: kazandiHucre, genis: true },
      { etiket: t('sk.train.durum.void'), deger: say(tamsayi(nesne(k.void).n), 'soluk') },
    ],
    bos: bitti ? null : t('sk.train.p16.karne.bos'),
  };
};

/** Bekleme satırı: sefer sürerken ve cümle yokken `p16.karakter.bekliyor` + «Counted so far: n» (karnenin `sayilan`ı). */
export const bekleme = (seferAcik: boolean, k: Nesne): { metin: string; ikinci: string } | null => {
  if (!seferAcik || Array.isArray(k.cumle)) return null;
  const n = tamsayi(k.sayilan);
  return { metin: t('sk.train.p16.karakter.bekliyor'), ikinci: tf('sk.train.p03.karakter.sayilan', n === null ? BOS : tam(n)) };
};
