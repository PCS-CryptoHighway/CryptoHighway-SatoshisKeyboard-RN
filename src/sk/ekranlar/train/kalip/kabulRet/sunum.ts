/**
 * TRAIN · P17 `kabul-ret` sunumu (R-17) — iOS `SKP17Sunum` (`SKP17Parcalari.swift` › `P17-SAF:BAS…SON`, I-P17a) +
 * `SKP17KarneSunum` (`SKP17Karnesi.swift` › `P17K-SAF:BAS…SON`, I-P17b) + `SKTrainKabulRetIstek` eşi. Saf: React/RN yok.
 *
 * Kurallar iOS nöbetinin KENDİ probe'una çivili (`__tests__/p17.test.tsx` T1: `sk_p17_kabul_ret_probe.swift`, fikstür
 * `sk_p17_t9_fikstur.json` = Server Zod'undan geçmiş cevaplar). HESAP YOK (KARAR 61): bant y0–y1, taraf, ATR, kilit ölçüleri
 * (fitil · gövde 1sa/4sa · ziyaret), uzaklık, geri hareket, dönme eşiği, geçme kapanışı, puanlanan kapanış, doğru/yanlış,
 * sayaçlar, kilit nedeni, taslağın kıstırılmış aralığı ve ret nedeni — HEPSİ sunucunun. Tek birim çevirisi fitil payı
 * 0–1 → % (`defter/sunum.oranYuzdesi`, hesap taramasının adlı istisnası). MUM n/K yalnız çizim kıstırması (pilot
 * `min(closes+1,K)`). Orkestra N1: «ATR(14)» başlığı `gorunurDurum.atr`, o yoksa önizlemenin `atr`ı.
 * P04'ün ortak parçaları (bant dolguları, pencere, yakınlık, uzaklaşma, olay farkı, vuruş) P04'ün kendi evinde
 * (`bolge/sunum.ts`): iOS P17 de `SKBolgeSunum`u çağırır — tek ev.
 * Sabit haneli P17 tablosu (KARAR 154 b, pilot `f0`/`fmt`): uzaklık doları ve ATR başlığı TAM dolar, ATR katları 2 hane,
 * fitil % 0 hane, ziyaret ortalaması 1 hane; fiyatlar (aralık, kilit, dönme eşiği) fiyat hane tablosuyla (`fiyatDolar`).
 */
import type { KabulRetGorunurDurum, KabulRetOnizlemeDto } from '../../sozlesme/sunucu';
import { DOLGU_BITEN, DOLGU_IZLENEN, DOLGU_TASLAK } from '../../bolge/sunum';
import { oranYuzdesi } from '../../defter/sunum';
import { fiyatDolar, oranMetni, sayiMetni, type SayiDili } from '../../../../sayi/sayi';
import { metin as sanalDolar } from '../../../../para/sanalDolar';
import { t, tf } from '../../dil';

export type Gorunur = KabulRetGorunurDurum;
export type Onizleme = KabulRetOnizlemeDto;
type HamBolge = KabulRetGorunurDurum['bolgeler'][number];
export type Rol = 'soluk' | 'amber' | 'veri' | 'metin' | 'zarar' | 'kazanc';
const TIRE = '—';
const sonlu = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
const tam = (n: number, dil: SayiDili) => sayiMetni(n, dil, { min: 0, max: 0 });
const iki = (n: number, dil: SayiDili) => sayiMetni(n, dil, { min: 2, max: 2 });

/** Sunucunun kilit ölçüsü (iOS `SKP17Sunum.Olcu`): fitil 0–1 ya da `null` («—»). */
export type Olcu = { fitil: number | null; govde1: number; govde4: number; ziyaret: number };
/** Sunucunun bölgesi, düz (iOS `SKP17Sunum.Bolge`; alan alan, hesap yok). */
export type Bolge = {
  id: string; n: number; side: string; st: string; okuma: string | null; y0: number; y1: number; ol: Olcu;
  lockT: number; lockP: number; touchT: number | null; touchP: number | null; resT: number | null; closes: number | null;
  bestAtr: number | null; uzaklikAtr: number | null; uzaklikFiyat: number | null; tutmaEsigi: number; kirilmaKapanisi: number;
  puanMumu: number; dogru: boolean | null;
};

/** DTO → düz bölge (iOS `SKP17Sunum.bolge`): bilinmeyen okuma `null` (söz yok, «—»). */
export const bolge = (z: HamBolge): Bolge => ({
  id: z.id, n: z.n, side: String(z.side), st: String(z.st), okuma: z.okuma === 'KABUL' || z.okuma === 'RET' ? z.okuma : null,
  y0: z.y0, y1: z.y1, ol: { fitil: z.ol.fitil, govde1: z.ol.govde1, govde4: z.ol.govde4, ziyaret: z.ol.ziyaret },
  lockT: z.lockT, lockP: z.lockP, touchT: z.touchT, touchP: z.touchP, resT: z.resT, closes: z.closes, bestAtr: z.bestAtr,
  uzaklikAtr: z.uzaklik?.atr ?? null, uzaklikFiyat: z.uzaklik?.fiyat ?? null, tutmaEsigi: z.tutmaEsigi,
  kirilmaKapanisi: z.kirilmaKapanisi, puanMumu: z.puanMumu, dogru: z.dogru,
});
/** Görünür durumun bölgeleri, sunucunun sırasıyla. */
export const bolgeler = (g: Pick<Gorunur, 'bolgeler'> | null | undefined): Bolge[] => (g?.bolgeler ?? []).map(bolge);

// ── Durum (Server `BOLGE_DURUMLARI`; pilot `isAct` · `isTested`) ──────────

export const aktif = (st: string): boolean => st === 'wait' || st === 'eval';
export const sinanmis = (st: string): boolean => st === 'held' || st === 'broken' || st === 'flat';

/** Durum sözünün anahtarı: held · broken P17'nin (DÖNDÜ · GEÇTİ); öteki beşi P04'ün aynı rol sözü; bilinmeyen VOID sözü. */
export const durumAnahtari = (st: string): string => {
  switch (st) {
    case 'wait': return 'sk.train.durum.bekliyor';
    case 'eval': return 'sk.train.p04.durum.eval';
    case 'held': return 'sk.train.p17.durum.held';
    case 'broken': return 'sk.train.p17.durum.broken';
    case 'flat': return 'sk.train.p04.durum.flat';
    case 'expired': return 'sk.train.p04.durum.expired';
    default: return 'sk.train.p04.durum.void';
  }
};
/** P04 tablosu (plan §4 S7: renk piyasayı söyler, ✓/✗ okumayı): puanlanan amber · DÖNDÜ veri · GEÇTİ zarar · öteki soluk. */
export const durumRolu = (st: string): Rol => (st === 'eval' ? 'amber' : st === 'held' ? 'veri' : st === 'broken' ? 'zarar' : 'soluk');
/** DOĞRU / YANLIŞ — yalnız sunucu `dogru` yazdıysa (P09 ortak sözü). */
export const dogruAnahtari = (d: boolean | null | undefined): string | null => (d == null ? null : d ? 'sk.train.p09.dogru' : 'sk.train.p09.yanlis');
/** X102 · S7: okumanın sonucu `kazanc` (P09/P10/P16 karnesiyle aynı rol). */
export const dogruRolu = (d: boolean): Rol => (d ? 'kazanc' : 'zarar');
/** Tostun kuyruğu (pilot `toast` :597-598 · d2 Q5): sunucunun `dogru`sundan; yoksa kuyruk yok. */
export const kuyrukAnahtari = (d: boolean | null | undefined): string | null => (d == null ? null : d ? 'sk.train.p17.olay.dogru' : 'sk.train.p17.olay.yanlis');
/** Okumanın sözü (`p17.okuma.<kod>`); bilinmeyen `null` («—»). */
export const okumaAnahtari = (o: string | null | undefined): string | null => (o === 'KABUL' || o === 'RET' ? `sk.train.p17.okuma.${o}` : null);
export const okumaMetni = (o: string | null | undefined): string => { const a = okumaAnahtari(o); return a ? t(a) : TIRE; };
export const durumMetni = (st: string): string => t(durumAnahtari(st));
/** Taraf sözü — P04'ün ortak anahtarı. */
export const tarafMetni = (side: string): string => t(side === 'S' ? 'sk.train.p04.taraf.S' : 'sk.train.p04.taraf.R');
/** iOS `tarafRengi`: destek veri · direnç zarar. */
export const tarafRolu = (side: string): 'veri' | 'zarar' => (side === 'S' ? 'veri' : 'zarar');

// ── Biçim ──────────────────────────────────────────────────────────────────

/** Pilot `zname`: taraf + seferdeki sıra («S1» · «R2»). */
export const ad = (side: string, n: number): string => `${side}${n}`;
/** «$97,150.00 – $97,420.50» (P04 bölge satırıyla aynı; iOS `SKSanalDolar.fiyat` = fiyat hane tablosu). */
export const aralik = (y0: number, y1: number, dil: SayiDili): string => `${fiyatDolar(y0, dil)} – ${fiyatDolar(y1, dil)}`;
/** Fitil payı 0–1 → % (TEK birim çevirisi; pilot `CK.yuzde(wick*100,0)`); yok ya da aralık dışı «—». */
export const fitil = (f: number | null | undefined, dil: SayiDili): string =>
  !sonlu(f) || f < 0 || f > 1 ? TIRE : oranMetni(oranYuzdesi(f), dil, 0);
/** GÖVDE KAPANIŞI «1sa · 4sa». */
export const govde = (g1: number, g4: number, dil: SayiDili): string => `${tam(g1, dil)} · ${tam(g4, dil)}`;
export const ziyaret = (n: number, dil: SayiDili): string => tam(n, dil);
/** İLK DEĞMEYE UZAKLIK «2.01 ATR · $830» — sunucunun iki sayısı; dolar TAM (pilot :629 `f0`, sabit P17 tablosu). */
export const uzaklik = (atr: number | null | undefined, fiyat: number | null | undefined, dil: SayiDili): string =>
  !sonlu(atr) || !sonlu(fiyat) ? TIRE : `${iki(atr, dil)} ATR · $${tam(fiyat, dil)}`;
/** KENARDAN GERİ HAREKET «0.29 / 1.00 ATR» — sunucunun `bestAtr`ı, dersin `AWAY`i. */
export const geriHareket = (bestAtr: number | null | undefined, away: number | null | undefined, dil: SayiDili): string =>
  `${sonlu(bestAtr) ? iki(bestAtr, dil) : TIRE} / ${sonlu(away) ? iki(away, dil) : TIRE} ATR`;
/** MUM n/K: puanlananda `closes + 1`, sonuçlananda `closes`; K'de kıstırılır. Bekleyen / SINANMADI / VOID → `null`. */
export const mum = (st: string, closes: number | null | undefined, k: number): number | null => {
  const tavan = Math.max(k, 1);
  if (st === 'eval') return Math.min(Math.max(closes ?? 0, 0) + 1, tavan);
  if (sinanmis(st)) return Math.min(Math.max(closes ?? 0, 0), tavan);
  return null;
};
export const mumSozu = (n: number, k: number, dil: SayiDili): string => `${tam(n, dil)} / ${tam(k, dil)}`;
/** Yerel saat `HH:mm` (iOS `SKP09Sunum.saat`, en_US_POSIX). */
export const saat = (ms: number): string => {
  const d = new Date(ms);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getHours())}:${p(d.getMinutes())}`;
};
/** KİLİT / DEĞDİ «10:00 · $98,250.10»; an ya da fiyat yoksa «—». */
export const anVeFiyat = (ms: number | null | undefined, f: number | null | undefined, sa: (ms: number) => string, dil: SayiDili): string =>
  ms == null || f == null ? TIRE : `${sa(ms)} · ${fiyatDolar(f, dil)}`;
/** «x ATR yükseklik» sayısı (önizlemenin `wAtr`ı, pilot `CK.fmt(j.wAtr,2)`). */
export const yukseklik = (wAtr: number, dil: SayiDili): string => iki(wAtr, dil);
/** N1: «ATR(14)» başlığı — `gorunurDurum.atr`, yoksa önizlemenin; ikisi de yoksa `null`. */
export const atrBaslik = (gorunurAtr: number | null | undefined, onizlemeAtr: number | null | undefined): number | null =>
  sonlu(gorunurAtr) ? gorunurAtr : sonlu(onizlemeAtr) ? onizlemeAtr : null;
/** ATR başlığının doları: TAM dolar (pilot `'$'+f0(atrNow)` :540; P09 ATR satırıyla aynı). */
export const atrBaslikMetni = (atr: number | null, dil: SayiDili): string => (atr === null ? TIRE : `$${tam(atr, dil)}`);

// ── Liste ve odak (pilot `listZones` :575-579 · `focusZone` :608-612) ────────

/** Açıklar `n` sırasıyla önce, sonra sonuçlananlar (son sonuçlanan üstte); en çok 3. */
export const liste = (zs: readonly Bolge[]): Bolge[] => {
  const acik = zs.filter(z => aktif(z.st)).sort((a, b) => a.n - b.n);
  const biten = zs.filter(z => !aktif(z.st)).sort((a, b) => (b.resT ?? 0) - (a.resT ?? 0));
  return [...acik, ...biten].slice(0, 3);
};
/** Puanlanan (en son değen) › son sonuçlanan (sınanmış) › bekleyende sunucunun ATR uzaklığı en küçük olan. */
export const odak = (zs: readonly Bolge[]): Bolge | null => {
  const enCok = (xs: readonly Bolge[], k: (z: Bolge) => number) => xs.reduce<Bolge | null>((m, z) => (m === null || k(z) > k(m) ? z : m), null);
  const e = enCok(zs.filter(z => z.st === 'eval'), z => z.touchT ?? 0);
  if (e) return e;
  const d = enCok(zs.filter(z => sinanmis(z.st)), z => z.resT ?? 0);
  if (d) return d;
  return zs.filter(z => z.st === 'wait' && z.uzaklikAtr !== null)
    .reduce<Bolge | null>((m, z) => (m === null || (z.uzaklikAtr ?? Infinity) < (m.uzaklikAtr ?? Infinity) ? z : m), null);
};

// ── Bant (P04 kuralı ve opaklıkları; iOS `SKP17Sunum.dolgu*` = `SKBolgeSunum.dolgu*`) ─────

export type BantRolu = 'destek' | 'direnc' | 'soluk' | 'taslak';
export type Bant = { id: string; ust: number; alt: number; rol: BantRolu; dolgu: number };
export const DOLGU = { izlenen: DOLGU_IZLENEN, biten: DOLGU_BITEN, taslak: DOLGU_TASLAK } as const;
/** İzlenen bölge taraf rengiyle .16; sonuçlanmış / VOID soluk .10 yalnız sonucu grafiğin penceresindeyse. */
export const bantlar = (zs: readonly Bolge[], pencereBasMs: number | null): Bant[] =>
  zs.flatMap((z): Bant[] => {
    const ust = Math.max(z.y0, z.y1);
    const alt = Math.min(z.y0, z.y1);
    if (aktif(z.st)) return [{ id: z.id, ust, alt, rol: z.side === 'S' ? 'destek' : 'direnc', dolgu: DOLGU_IZLENEN }];
    if (pencereBasMs === null || z.resT === null || !(z.resT >= pencereBasMs)) return [];
    return [{ id: z.id, ust, alt, rol: 'soluk', dolgu: DOLGU_BITEN }];
  });
/** Sunucunun kıstırılmış taslağı (önizleme `taslak`) amber bant (pilot `st:'draft'`). */
export const taslakBandi = (y0: number, y1: number): Bant => ({ id: 'taslak', ust: Math.max(y0, y1), alt: Math.min(y0, y1), rol: 'taslak', dolgu: DOLGU_TASLAK });
/** iOS `bantHex`: destek veri · direnç zarar · soluk · taslak amber. */
export const bantRengi = (r: BantRolu): 'veri' | 'zarar' | 'soluk' | 'amber' =>
  r === 'destek' ? 'veri' : r === 'direnc' ? 'zarar' : r === 'soluk' ? 'soluk' : 'amber';

// ── Panel kipi (pilot `renderPanel` :554-566) ─────────────────────────────

export type Panel =
  | { tur: 'cevrimdisi' } | { tur: 'kayit' } | { tur: 'taslak' } | { tur: 'yukleniyor' }
  | { tur: 'kilit'; neden: string } | { tur: 'bos'; serbest: number | null };
/** Öncelik: ÇEVRİMDIŞI (okuma düştü · grafik OFFLINE · önizleme OFFLINE) › kayıt › taslak › önizleme yok › kilit › boş. */
export const panel = (p: {
  okumaDustu: boolean; grafikCevrimdisi: boolean; onizlemeVar: boolean; onizlemeNeden: string | null;
  kayitBekleniyor: boolean; taslakVar: boolean; serbest: number | null;
}): Panel => {
  if (p.okumaDustu || p.grafikCevrimdisi || p.onizlemeNeden === 'OFFLINE') return { tur: 'cevrimdisi' };
  if (p.kayitBekleniyor) return { tur: 'kayit' };
  if (p.taslakVar) return { tur: 'taslak' };
  if (!p.onizlemeVar) return { tur: 'yukleniyor' };
  if (p.onizlemeNeden !== null) return { tur: 'kilit', neden: p.onizlemeNeden };
  return { tur: 'bos', serbest: p.serbest };
};
/** Kilit nedeninin sözü: MAXZ · TUR_DOLU 400 sebebiyle AYNI söz (`p17.ret.*`), HAZIR_DEGIL · OFFLINE `p17.kilit.*`. */
export const kilitAnahtari = (neden: string): string | null =>
  neden === 'MAXZ' || neden === 'TUR_DOLU' ? `sk.train.p17.ret.${neden}`
    : neden === 'HAZIR_DEGIL' || neden === 'OFFLINE' ? `sk.train.p17.kilit.${neden}` : null;
export const RET_NEDENLERI = ['MAXZ', 'FIYATI_KAPSIYOR', 'FIYATA_YAKIN', 'TUR_DOLU', 'ZIYARET_YOK'] as const;
/** Taslağın ret nedeni → `p17.ret.<kod>`; bilinmeyen `null` (genel 400 satırı, KARAR 149). */
export const retAnahtari = (r: string): string | null => ((RET_NEDENLERI as readonly string[]).includes(r) ? `sk.train.p17.ret.${r}` : null);
/** Üç tuşun sırası (pilot :562 · 535-a T): KABUL · RET · YENİDEN alt alta. */
export const TUS_SIRASI = ['KABUL', 'RET', 'YENIDEN'] as const;
/** KABUL / RET açık ⇔ Server `kilitAcik` ∧ taslağın `ret`i yok ∧ istek sürmüyor ∧ çevrimdışı değil. YENİDEN her zaman açık. */
export const tusAcik = (kilitAcik: boolean, ret: string | null, mesgul: boolean, cevrimdisi: boolean): boolean =>
  kilitAcik && ret === null && !mesgul && !cevrimdisi;
/** Çizim kilitli: çevrimdışı · önizleme «kapalı» dedi · önizleme yok (pilot `ready`) · çizim aralığında değil (4SA bakış). */
export const cizimKilitli = (cevrimdisi: boolean, kilitAcik: boolean | null, cizimAraligi: boolean): boolean =>
  cevrimdisi || kilitAcik !== true || !cizimAraligi;
/** Taslak tarafı (P04 `taslakTarafiY` kuralı, Server `bolgeYargisi`): bant ortası canlı fiyatın y'sinin altındaysa DESTEK. */
export const taslakTarafi = (bas: number, son: number, canliY: number | null): 'S' | 'R' | null =>
  canliY === null || !Number.isFinite(canliY) || !Number.isFinite(bas) || !Number.isFinite(son) ? null : (bas + son) / 2 > canliY ? 'S' : 'R';

// ── İstek gövdeleri (iOS `SKTrainKabulRetIstek`): önizleme sorgusu ve karar AYNI üç ham değerden ─────

export type Taslak = { a: number; b: number; dokunus: boolean };
/** `GET /sefer/:id/onizleme?a&b&dokunus` (sıra a, b, dokunus); taslaksız boş sorgu. */
export const onizlemeSorgusu = (x: Taslak | null): Record<string, string> =>
  x ? { a: String(x.a), b: String(x.b), dokunus: x.dokunus ? '1' : '0' } : {};
/** `POST /sefer/:id/tur` kararı `{cizim: {a, b, dokunus}, okuma}`; bilinmeyen okuma gövde kurmaz. */
export const karar = (x: Taslak, okuma: string): { cizim: { a: number; b: number; dokunus: boolean }; okuma: 'KABUL' | 'RET' } | null =>
  okuma === 'KABUL' || okuma === 'RET' ? { cizim: { a: x.a, b: x.b, dokunus: x.dokunus }, okuma } : null;
/** Önizleme ritmi (iOS 15 sn). */
export const ONIZLEME_RITMI_MS = 15_000;
/** Dokunuş ile sürükleme arasındaki eşik (pt) — iOS `dokunusPayi`. */
export const DOKUNUS_PAYI = 6;

// ═══ Karne (kare 4–5; iOS `SKP17KarneSunum`) ═══════════════════════════════

export type KarneRol = Rol | 'vurgu';
export type Hucre = { metin: string; rol: KarneRol };
export type Satir = { etiket: string; deger: Hucre };
export type BolgeSatiri = { ad: Hucre; okuma: Hucre; fitil: Hucre; sonuc: Hucre; isaret: Hucre };
type Nesne = Record<string, unknown>;
const nesne = (v: unknown): Nesne => (v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as Nesne) : {});
const sayi = (v: unknown): number | null => (sonlu(v) ? v : null);
const dize = (v: unknown): string | null => (typeof v === 'string' ? v : null);

/** Sefer sürerken karne yalnız okuma varken görünür — sunucunun `tur.okunan` sayısı. */
export const okunanVar = (k: unknown): boolean => (sayi(nesne(nesne(k).tur).okunan) ?? 0) > 0;

/** Sunucunun bölge kaydı → tablo satırı. Şekli tutmayan düşer. Durum sözü ve rolü ekranla aynı; doğru/yanlış yalnız `dogru`dan. */
export const bolgeSatirlari = (ham: readonly unknown[], dil: SayiDili): BolgeSatiri[] =>
  ham.flatMap((h): BolgeSatiri[] => {
    const o = nesne(h);
    const n = sayi(o.n);
    const side = dize(o.side);
    const st = dize(o.st);
    if (n === null || side === null || st === null) return [];
    const isaret: Hucre = o.dogru === true ? { metin: t('sk.train.p09.dogru'), rol: 'kazanc' }
      : o.dogru === false ? { metin: t('sk.train.p09.yanlis'), rol: 'zarar' } : { metin: TIRE, rol: 'soluk' };
    return [{
      ad: { metin: ad(side, Math.trunc(n)), rol: side === 'S' ? 'veri' : 'zarar' },
      okuma: { metin: okumaMetni(dize(o.okuma)), rol: 'soluk' },
      fitil: { metin: fitil(sayi(nesne(o.ol).fitil), dil), rol: 'metin' },
      sonuc: { metin: durumMetni(st), rol: durumRolu(st) },
      isaret,
    }];
  });
/** VOID dipnotu, VOID bölge başına (`p17.olay.void`; KARAR 140: tur yalnız üç VOID'de VOID). */
export const voidDipnotlari = (ham: readonly unknown[]): string[] =>
  ham.flatMap(h => {
    const o = nesne(h);
    const n = sayi(o.n);
    const side = dize(o.side);
    return dize(o.st) === 'void' && n !== null && side !== null ? [tf('sk.train.p17.olay.void', ad(side, Math.trunc(n)))] : [];
  });

/** `KabulRetTurKarnesi` aynası (alan alan). Şekli tutmazsa `null`. */
export type TurGirdisi = { okunan: number; ulasti: number; dogruA: number; dogruB: number; retA: number; retB: number; kabulA: number; kabulB: number; kilitAtr: number | null; voidN: number };
export const turGirdisi = (k: unknown): TurGirdisi | null => {
  const o = nesne(k);
  const cift = (v: unknown) => [sayi(nesne(v).a), sayi(nesne(v).b)] as const;
  const [da, db] = cift(o.dogru);
  const [ra, rb] = cift(o.retDondu);
  const [ka, kb] = cift(o.kabulDonmedi);
  const okunan = sayi(o.okunan);
  const ulasti = sayi(o.ulasti);
  const voidN = sayi(nesne(o.void).n);
  if (okunan === null || ulasti === null || da === null || db === null || ra === null || rb === null || ka === null || kb === null || voidN === null) return null;
  return { okunan, ulasti, dogruA: da, dogruB: db, retA: ra, retB: rb, kabulA: ka, kabulB: kb, kilitAtr: sayi(o.kilitAtrOrt), voidN };
};
/** `KabulRetKarnesi` aynası. */
export type DersGirdisi = { okunan: number; puanlanan: number; dogruSayisi: number; dogruOk: number | null; dogruN: number | null; ortFitil: number | null; ortZiyaret: number | null; hicUlasilmadi: number; kilitAtr: number | null };
export const dersGirdisi = (k: unknown): DersGirdisi | null => {
  const o = nesne(k);
  const okunan = sayi(o.okunan);
  const puanlanan = sayi(o.puanlanan);
  const dogruSayisi = sayi(o.dogruSayisi);
  const hic = sayi(o.hicUlasilmadi);
  if (okunan === null || puanlanan === null || dogruSayisi === null || hic === null) return null;
  const d = o.dogru === null || o.dogru === undefined ? null : nesne(o.dogru);
  return { okunan, puanlanan, dogruSayisi, dogruOk: d ? sayi(d.ok) : null, dogruN: d ? sayi(d.n) : null, ortFitil: sayi(o.ortFitil), ortZiyaret: sayi(o.ortZiyaret), hicUlasilmadi: hic, kilitAtr: sayi(o.kilitAtrOrt) };
};
/** Kilitteki ATR ortalaması (iOS `SKSanalDolar.metin`: `$` · iki hane); yoksa «—». */
export const atrOrt = (x: number | null, dil: SayiDili): string => (sonlu(x) ? sanalDolar(x, dil) : TIRE);

const satir = (k: string, d: string, r: KarneRol = 'metin'): Satir => ({ etiket: t(k), deger: { metin: d, rol: d === TIRE ? 'soluk' : r } });
/** Kare 4 sayıları. Okuma yokken hepsi «—»; `b` 0 iken oran «—»; VOID satırı yalnız VOID bölge varken. */
export const sayilar = (x: TurGirdisi, dil: SayiDili): Satir[] => {
  const var_ = x.okunan > 0;
  const n = (v: number) => (var_ ? tam(v, dil) : TIRE);
  const oran = (a: number, b: number) => (var_ && b > 0 ? `${tam(a, dil)} / ${tam(b, dil)}` : TIRE);
  const s = [
    satir('sk.train.p17.karne.okunan', n(x.okunan)),
    satir('sk.train.p17.karne.ulasti', n(x.ulasti)),
    satir('sk.train.p09.dogruOkuma', oran(x.dogruA, x.dogruB), 'kazanc'),
    satir('sk.train.p17.karne.retDondu', oran(x.retA, x.retB)),
    satir('sk.train.p17.karne.kabulDonmedi', oran(x.kabulA, x.kabulB)),
    satir('sk.train.p17.karne.kilitAtr', var_ ? atrOrt(x.kilitAtr, dil) : TIRE, 'veri'),
  ];
  if (x.voidN > 0) s.push(satir('sk.train.p12.void', tam(x.voidN, dil), 'soluk'));
  return s;
};
/** «Round close» rozeti — sunucunun sefer ve tur durumu. Sıra: ACIK · SURESI_DOLDU · (tur VOID ya da sefer VOID) · BITTI. */
export const kapanis = (p: { seferDurumu: string; turVoid: boolean; turCumlesi: string | null; sureSatiri: string | null; seriSatiri: string | null }): { rozet: Hucre; aciklama: string | null } => {
  if (p.seferDurumu === 'ACIK') return { rozet: { metin: t('sk.train.p09.acik'), rol: 'soluk' }, aciklama: p.turCumlesi };
  if (p.seferDurumu === 'SURESI_DOLDU') return { rozet: { metin: t('sk.train.durum.suresiDoldu'), rol: 'soluk' }, aciklama: p.sureSatiri };
  if (p.turVoid || p.seferDurumu === 'VOID') return { rozet: { metin: t('sk.train.p09.durum.void'), rol: 'vurgu' }, aciklama: null };
  if (p.seferDurumu === 'BITTI') return { rozet: { metin: t('sk.train.etiket.seri'), rol: 'kazanc' }, aciklama: p.seriSatiri };
  return { rozet: { metin: TIRE, rol: 'soluk' }, aciklama: null };
};
/** TÜM TURLAR: `okunan · puanlanan · doğru`; hiç okuma yoksa «—». */
export const tumTurlar = (d: DersGirdisi | null, dil: SayiDili): string =>
  d === null || !(d.okunan > 0) ? TIRE : tf('sk.train.p17.tumTurlarSatir', tam(d.okunan, dil), tam(d.puanlanan, dil), tam(d.dogruSayisi, dil));
/** Kare 5. Hazır = sunucu `dogru` yazmış (≥ 3 puanlanan); değilse dört satır «—» + bekleme sözü (sayı sunucunun). */
export const ders = (d: DersGirdisi, dil: SayiDili): { baslik: string; dogru: Hucre; sayilar: Satir[]; bos: string | null } => {
  if (d.dogruOk === null || d.dogruN === null) {
    const bos = (k: string): Satir => ({ etiket: t(k), deger: { metin: TIRE, rol: 'soluk' } });
    return {
      baslik: t('sk.train.p17.okumaSonuclari'),
      dogru: { metin: TIRE, rol: 'soluk' },
      sayilar: [bos('sk.train.p17.ortFitil'), bos('sk.train.p17.ortZiyaret'), bos('sk.train.p17.hicUlasilmadi'), bos('sk.train.p17.karne.kilitAtr')],
      bos: tf('sk.train.p17.karakter.bekliyor', tam(d.puanlanan, dil)),
    };
  }
  return {
    baslik: tf('sk.train.p17.sonra', tam(d.puanlanan, dil)),
    dogru: { metin: `${tam(d.dogruOk, dil)} / ${tam(d.dogruN, dil)}`, rol: 'kazanc' },
    sayilar: [
      satir('sk.train.p17.ortFitil', fitil(d.ortFitil, dil)),
      satir('sk.train.p17.ortZiyaret', d.ortZiyaret !== null ? sayiMetni(d.ortZiyaret, dil, { min: 1, max: 1 }) : TIRE),
      satir('sk.train.p17.hicUlasilmadi', tam(d.hicUlasilmadi, dil)),
      satir('sk.train.p17.karne.kilitAtr', atrOrt(d.kilitAtr, dil), 'veri'),
    ],
    bos: null,
  };
};
