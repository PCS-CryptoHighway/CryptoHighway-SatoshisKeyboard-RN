/**
 * TRAIN · kalıp `tasfiye` (P08) saf katmanı (R-7, React'sız) — iOS eşleri: `SKP08Saf` (P08-SAF bloğu) · `SKP08Sunum`
 * (+ P08-IKINCI-KATMAN) · `SKTasfiyeKurulumu` (`SKKalipTasfiye`) · `SKTrainTasfiye*` okuyucuları · `SKP08KarneSunum`
 * (`SKP08Karnesi`, kare 5 + karne). Web ikizi `patterns/liquidation/sunum.ts` (W-7).
 *
 * HESAP YOK (KARAR 61 · T1): çizgi, mesafe, bant, ücret, K/Z, büyüklük, kapanış dökümü sunucunun (S-P08 `gorunurDurum`,
 * önizleme, tur `sonuc`u). İstemci okur, birim çevirir (P1X → $ `bicim`ten, oran → yüzde `defter/sunum.oranYuzdesi`),
 * biçimler ve yerleştirir. Gösterge oranı bir çizim yeridir (sunucunun mesafesi ÷ sunucunun ölçeği), kaydırıcı değeri
 * adımlı dokunuş yeri (`parcalar/SkKaydirici`).
 */
import { seciliParaDili } from '../../../../para/sanalDolar';
import { kaldiracMetni, oranMetni, sayiMetni, yuzdeSabit } from '../../../../sayi/sayi';
import type { SkRol } from '../../../../ekran/tema';
import { t, tf } from '../../dil';
import { aralik as kisaAralik, para, pnlRolu } from '../../bicim';
import { gecen, kisaAd, oranYuzdesi } from '../../defter/sunum';
import type { SkCanliDeger } from '../../../../bilgi/SkBilgiSayfasi';
import type { HamNesne } from '../../tipler';
import type { TasfiyeGorunurDurum, TasfiyeOnizlemeDto } from '../../sozlesme/sunucu';
import { gorunurOku, onizlemeOku } from '../../tipler/tasfiye';
import { fiyatHane, usd } from '../zamanaYayma/sunum';

export const BOS = '—';
const dil = seciliParaDili;

export type Yon = 'long' | 'short';
export const YONLER: readonly Yon[] = ['long', 'short'];
export type Bant = 'veri' | 'amber' | 'zarar';
export type Gorunur = Omit<TasfiyeGorunurDurum, 'yon' | 'bant'> & { yon: Yon; bant: Bant | null };
type AcilisDto = Extract<TasfiyeOnizlemeDto, { dal: 'acilis' }>;
export type AcilisOnizlemesi = Omit<AcilisDto, 'secim' | 'varsayilan'> & {
  secim: Omit<AcilisDto['secim'], 'yon'> & { yon: Yon };
  varsayilan: Omit<AcilisDto['varsayilan'], 'yon'> & { yon: Yon };
};
export type KaldiracOnizlemesi = Extract<TasfiyeOnizlemeDto, { dal: 'kaldirac' }>;
export type Onizleme = AcilisOnizlemesi | KaldiracOnizlemesi;

// ── Ritimler (iOS `SKP08Saf`) ─────────────────────────────────────────────

/** §4 S4: kaydırıcı sürüklenirken kaldıraç önizlemesi en çok 4/sn. */
export const KAYDIRICI_ONIZLEME_SN = 0.25;
/** §3 ders 5: pozisyon açıkken (ekranda + önde) `GET /sefer` ritmi. */
export const POZISYON_TAZELEME_SN = 1;
/** Server `MUM_GECIKME_MS` (5 sn): saat başı 409'dan sonra OPEN'ın beklediği süre (sessiz donma yok). */
export const SAAT_OTURMA_SN = 5;
/** P06 d1 Z2 emsali: peş peşe seçim dokunuşları tek istek (son seçim). */
export const ONIZLEME_ERTELEMESI_MS = 400;

// ── Yerleşim (pilot `gauge`) ─────────────────────────────────────────────

/** Dolu oran = sunucunun ATR cinsinden mesafesi ÷ ölçek, [%2, %100]; mesafe yoksa boş. */
export const gostergeOrani = (mesafe: number | null | undefined, olcek: number): number => {
  if (mesafe === null || mesafe === undefined || !Number.isFinite(mesafe) || !(olcek > 0)) return 0;
  return Math.max(0.02, Math.min(1, mesafe / olcek));
};
/** Çentik yeri (pilot `100/SCALE` · `300/SCALE`); ölçek içinde değilse çizilmez. */
export const centikOrani = (esik: number, olcek: number): number | null =>
  !Number.isFinite(esik) || !(olcek > 0) || !(esik > 0) || !(esik < olcek) ? null : esik / olcek;

/** `TEMINATLAR` ("50,100,250") → artan liste; biri pozitif tamsayı değilse `null` (iOS `Int(String)`; uydurma yok). */
export const teminatlar = (s: string): number[] | null => {
  const l = s.split(',').map(x => x.trim());
  if (l.length === 0 || l.some(x => !/^[+]?\d+$/.test(x) || !(Number(x) > 0))) return null;
  return l.map(Number).sort((a, b) => a - b);
};

/** Önizleme ŞİMDİKİ seçimin mi (bayat satır gösterilmez). */
export const eslesir = (o: AcilisOnizlemesi, yon: Yon, kaldirac: number, teminat: number): boolean =>
  o.secim.yon === yon && o.secim.kaldirac === kaldirac && o.secim.teminat === teminat;

/** OPEN neden bekliyor (KARAR 97 sırası: önizleme → canlı → RED → saat başı → bakiye). `null` = açık. */
export type AcilisBeklemesi = 'onizlemeYok' | 'cevrimdisi' | 'reddedildi' | 'saatOturuyor' | 'yetersiz';
export const acilisBeklemesi = (o: AcilisOnizlemesi | null, saatOturuyor: boolean): AcilisBeklemesi | null => {
  if (!o) return 'onizlemeYok';
  if (o.canli === null || o.tasfiyeFiyati === null || o.mesafe === null) return 'cevrimdisi';
  if (o.red === true) return 'reddedildi';
  if (saatOturuyor) return 'saatOturuyor';
  if (o.bakiyeYeter !== true) return 'yetersiz';
  return null;
};

/** Açık pozisyonun ara hâli (§3 ders 4). Tasfiye funding'den önce gelir (borsa kapatıyor). */
export type AraHal = 'tasfiyeEdiliyor' | 'fundingBekliyor';
export const araHal = (g: Gorunur, simdiMs: number): AraHal | null => {
  if (g.tasfiyeBekliyor === true) return 'tasfiyeEdiliyor';
  if (Number.isFinite(simdiMs) && simdiMs >= g.funding.sonrakiMs) return 'fundingBekliyor';
  return null;
};

/** Kaydırıcının not satırı: önizleme yalnız şimdiki taslağınsa söz söyler (pilot `S.note`). */
export type KaldiracNotu = { tur: 'kisildi'; kaldirac: number } | { tur: 'reddedildi' };
export const kaldiracNotu = (o: KaldiracOnizlemesi | null, taslak: number | null): KaldiracNotu | null => {
  if (!o || taslak === null || o.istenen !== taslak) return null;
  if (o.red === true) return { tur: 'reddedildi' };
  if (o.kisildi) return { tur: 'kisildi', kaldirac: o.kaldirac };
  return null;
};
/** Bırakınca karar gider mi: değer değişti ve o değerin önizlemesi RED demiyor (RED'de pozisyon değişmez). */
export const kaldiracGonderilir = (o: KaldiracOnizlemesi | null, hedef: number, simdiki: number): boolean => {
  if (hedef === simdiki) return false;
  if (o && o.istenen === hedef && o.red === true) return false;
  return true;
};

/** `POST /sefer/:id/tur` = Server `P08IstemciAcisSemasi` `{yon, kaldirac, teminat}` (katı). */
export const acilisGovdesi = (yon: Yon, kaldirac: number, teminat: number) => ({ yon, kaldirac, teminat });
/** `POST /tur/:id/karar` = Server `P08IstemciKararSemasi` (katı, `islem` ayrımlı). */
export const kaldiracGovdesi = (kaldirac: number) => ({ islem: 'kaldirac', kaldirac });
export const kapatGovdesi = () => ({ islem: 'kapat' });

/** Canlı alanlar geldi mi (biri yoksa satır OFFLINE; yarım canlı yok). `bant` ATR'ye bağlı, burada sorulmaz. */
export const canliMi = (g: Gorunur): boolean =>
  g.markFiyat !== null && g.sonIslem !== null && g.mesafe !== null && g.uyari !== null && g.kzNetP1x !== null && g.ucretP1x !== null;
/** Canlı rozeti: açık pozisyonun perp alanları söyler; pozisyon yokken önizleme anlık görüntüsü söz söylemez (`null`). */
export const canliRozeti = (g: Gorunur | null): boolean | null => (g ? canliMi(g) : null);

// ── Okuyucular (Server S-P08 şemaları, üretilmiş) + iOS'un üstüne reddettikleri ──

type Nesne = Record<string, unknown>;
const nesne = (v: unknown): Nesne | null => (v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as Nesne) : null);
const yonMu = (v: unknown): v is Yon => v === 'long' || v === 'short';
const BANTLAR: readonly unknown[] = ['veri', 'amber', 'zarar'];
/** iOS OLMAYAN null'lanabilir anahtarı `nil` okur (sunucu `null` yazar); üretilmiş okuyucu anahtarı ister. */
const doldur = (o: Nesne, anahtarlar: readonly string[]): Nesne => {
  const c = { ...o };
  for (const a of anahtarlar) if (!(a in c)) c[a] = null;
  return c;
};
/** iOS `SKTrainTasfiyeMesafesi`: sonlu yüzdesi olmayan mesafe mesafe değildir. */
const mesafeOku = (m: unknown): { yuzde: number; atr: number | null } | null => {
  const o = nesne(m);
  if (!o || typeof o.yuzde !== 'number' || !Number.isFinite(o.yuzde)) return null;
  return { yuzde: o.yuzde, atr: typeof o.atr === 'number' && Number.isFinite(o.atr) ? o.atr : null };
};
const GORUNUR_NULL = ['enYakinAtr', 'markFiyat', 'sonIslem', 'mesafe', 'bant', 'uyari', 'kzNetP1x', 'ucretP1x', 'tasfiyeBekliyor'] as const;

export const gorunurDurumu = (v: unknown): Gorunur | null => {
  const ham = nesne(v);
  if (!ham) return null;
  const o = doldur(ham, GORUNUR_NULL);
  o.mesafe = mesafeOku(o.mesafe);
  const f = nesne(o.funding);
  if (f && !('teminattanP1x' in f)) return null;
  const g = gorunurOku(o);
  if (!g || !yonMu(g.yon)) return null;
  // iOS `SKTrainTasfiyeGorunurDurumu`: giriş, adet > 0 · çizgi ≥ 0 (1x LONG'da yok) · ATR > 0 · ölçek > 0.
  if (!(g.giris > 0) || !(g.adet > 0) || !(g.tasfiyeFiyati >= 0) || !(g.atr.deger > 0) || !(g.olcekAtr > 0)) return null;
  return { ...g, yon: g.yon, bant: BANTLAR.includes(g.bant) ? (g.bant as Bant) : null };
};

const ACILIS_NULL = ['canli', 'atr', 'giris', 'adet', 'tasfiyeFiyati', 'acilisUcretiP1x', 'mesafe', 'bakiyeYeter', 'red'] as const;
const KALDIRAC_NULL = ['canli', 'mesafe', 'red'] as const;
export const onizlemeDurumu = (v: unknown): Onizleme | null => {
  const ham = nesne(v);
  if (!ham || ham.kalip !== 'tasfiye') return null;
  if (ham.dal === 'acilis') {
    const o = doldur(ham, ACILIS_NULL);
    o.mesafe = mesafeOku(o.mesafe);
    const p = onizlemeOku(o);
    if (!p || p.dal !== 'acilis' || !yonMu(p.secim.yon) || !yonMu(p.varsayilan.yon) || p.secenekler.teminatlar.length === 0) return null;
    return p as AcilisOnizlemesi;
  }
  if (ham.dal === 'kaldirac') {
    const o = doldur(ham, KALDIRAC_NULL);
    o.mesafe = mesafeOku(o.mesafe);
    const p = onizlemeOku(o);
    return p && p.dal === 'kaldirac' ? p : null;
  }
  return null;
};

// ── Ders sabitleri (iOS `SKTasfiyeKurulumu`: okuma, hesap değil; biri okunmazsa `null`) ──

export type TasfiyeKurulumu = {
  sembol: string;
  taban: string;
  kaldiracMin: number;
  kaldiracMax: number;
  kaldiracAdim: number;
  kaldiracVarsayilan: number;
  teminatlar: number[];
  teminatVarsayilan: number;
  atrN: number;
  atrAraligi: string;
  fee: number;
  /** ⓘ «HESABI GÖSTER»: `MMR` (m); okunamazsa formül satırı yok, kurulum düşmez. */
  mmr: number | null;
};
export const tasfiyeKurulumu = (s: Readonly<Record<string, { deger: unknown } | undefined>>): TasfiyeKurulumu | null => {
  const metin = (a: string) => (typeof s[a]?.deger === 'string' ? (s[a]!.deger as string) : null);
  const sayi = (a: string) => (typeof s[a]?.deger === 'number' && Number.isFinite(s[a]!.deger) ? (s[a]!.deger as number) : null);
  const tam = (a: string) => {
    const n = sayi(a);
    return n !== null && Number.isInteger(n) ? n : null;
  };
  const sembol = metin('SYM');
  const [lmin, lmax, adim, lv] = [tam('KALDIRAC_MIN'), tam('KALDIRAC_MAX'), tam('KALDIRAC_ADIM'), tam('KALDIRAC_VARSAYILAN')];
  const tl = metin('TEMINATLAR');
  const liste = tl === null ? null : teminatlar(tl);
  const tv = tam('TEMINAT_VARSAYILAN');
  const [n, ai, fee] = [tam('ATR_N'), metin('ATR_ARALIK'), sayi('FEE')];
  if (sembol === null || lmin === null || lmax === null || adim === null || !(adim > 0) || lv === null || !(lmin <= lv && lv <= lmax)) return null;
  if (liste === null || tv === null || !liste.includes(tv) || n === null || ai === null || fee === null) return null;
  const m = sayi('MMR');
  return {
    sembol, taban: kisaAd(sembol), kaldiracMin: lmin, kaldiracMax: lmax, kaldiracAdim: adim, kaldiracVarsayilan: lv,
    teminatlar: liste, teminatVarsayilan: tv, atrN: n, atrAraligi: ai, fee, mmr: m !== null && m > 0 && m < 1 ? m : null,
  };
};

// ── Biçimler (iOS `SKP08Sunum`) ──────────────────────────────────────────

/** Pilot `pctS`: işaretsiz yüzde, 2 hane — EN `1.60%` · TR `%1,60` (tek biçimleyici). */
export const yuzde = (p: number): string => yuzdeSabit(p, dil(), 2);
/** Pilot `atrS`: ≥ 100 tam sayı, altı 1 hane + « ATR». */
export const atrMetni = (a: number | null | undefined): string => {
  if (a === null || a === undefined || !Number.isFinite(a)) return BOS;
  const h = Math.abs(a) >= 100 ? 0 : 1;
  return tf('sk.train.p08.atrBirim', sayiMetni(a, dil(), { min: h, max: h }));
};
/** Fiyat (pilot `px` = 2 hane); çizgi 0 ise «NONE» (1x LONG tasfiye olmaz). */
export const cizgiMetni = (f: number | null | undefined): string => {
  if (f === null || f === undefined) return BOS;
  return f > 0 ? fiyatHane(f, 2) : t('sk.train.p08.yok');
};
/** Ücret tutarı (sunucunun P1X'i), eksi işaretli; «% of margin» yok (S-P08'de oran alanı yok, istemci bölmez). */
export const ucretMetni = (p1x: number): string => eksiP1x(p1x);
export const kaldiracYazisi = (l: number): string => kaldiracMetni(l, dil(), 0);
/** KARAR 58 (c): LONG · SHORT iki dilde aynı terim — terminalin katalog anahtarı. */
export const yonMetni = (y: Yon): string => t(y === 'long' ? 'sk.terminal.long' : 'sk.terminal.short');
/** Bant → rol (P08-PLAN §2: üç mevcut rol); bant yoksa soluk. */
export const bantRolu = (b: Bant | null): SkRol => b ?? 'soluk';
/** Çentik ve ölçek sayısı: 0–1 hane. */
export const centikMetni = (c: number): string => sayiMetni(c, dil(), { min: 0, max: 1 });
/** Şerit ATR etiketi: `ATR 14 · 1H`. */
export const atrEtiketi = (k: TasfiyeKurulumu): string => tf('sk.train.p08.atr', String(k.atrN), kisaAralik(k.atrAraligi, dil()));
/** Ders sabiti oranı (0.001 → «0.1%»): biçim, hesap değil — yüzde birimi `defter/sunum.oranYuzdesi` (iOS `SKSayi.bps`). */
const oran = (o: number): string => oranMetni(oranYuzdesi(o), dil(), 2);
/** Dersin `FEE` etiketi: `FEE · 0.1%`. */
export const ucretEtiketi = (k: Pick<TasfiyeKurulumu, 'fee'>): string => tf('sk.train.etiket.ucret', oran(k.fee));
/** BÜYÜKLÜK hücresi: `$2,500.00 · 0.0389 BTC` (adet 4 hane). */
export const buyuklukMetni = (o: AcilisOnizlemesi | null, taban: string): string => {
  if (!o) return BOS;
  return [para(o.buyuklukP1x), o.adet === null ? BOS : `${sayiMetni(o.adet, dil(), { min: 4, max: 4 })} ${taban}`].join(' · ');
};
/** Kutunun LIQ hücresi: `$61,889.30 · 3.60% · 2.3 ATR`; mesafe yoksa «—». */
export const kutuLiqMetni = (o: AcilisOnizlemesi | null): string => {
  if (!o || !o.mesafe) return BOS;
  return [cizgiMetni(o.tasfiyeFiyati), yuzde(o.mesafe.yuzde), atrMetni(o.mesafe.atr)].join(' · ');
};
/** OPEN tuşu: `OPEN LONG 25x`. */
export const acTusMetni = (yon: Yon, l: number): string => tf('sk.train.p08.ac', yonMetni(yon), kaldiracYazisi(l));

// ── ⓘ ikinci katman (I-P08c · pilot `sheetHTML` :296-318) — yalnız yerleştirme + biçim ──

/** Dersin ⓘ sayfası (oynatıcının `dersBilgiKimligi('P08')` ile aynı kimlik). */
export const BILGI_KIMLIGI = 'train.ders.p08';
const teminatSatiri = (d: string): SkCanliDeger => ({ etiket: t('sk.train.p08.teminat'), deger: d });
const buyuklukSatiri = (p1x: number, l: number): SkCanliDeger => ({ etiket: t('sk.train.p08.buyukluk'), deger: `${para(p1x)} · ${kaldiracYazisi(l)}` });
const liqSatiri = (f: number): SkCanliDeger => ({ etiket: t('sk.train.p08.liq'), deger: cizgiMetni(f) });
const mesafeSatiri = (m: { yuzde: number; atr: number | null }): SkCanliDeger => ({
  etiket: t('sk.train.p08.tasfiyeye'),
  deger: [yuzde(m.yuzde), m.atr === null ? null : atrMetni(m.atr)].filter((x): x is string => x !== null).join(' · '),
});
/** Pilot «HESABI GÖSTER» ücret satırı `N × 0.1% = fo`: üç sayı da sunucudan (N · FEE sabiti · açılış ücreti). */
export const ucretFormulu = (buyuklukP1x: number, fee: number, ucretP1x: number): string =>
  `${para(buyuklukP1x)} × ${oran(fee)} = ${para(ucretP1x)}`;
/** Pilot «SENİNKİ»: `E × (1 - 1/L) ÷ (1 - m) = LIQ` (SHORT `+`). Değerler yerine konur, istemci çarpmaz; 1x LONG ya da `MMR` yoksa satır yok. */
export const liqFormulu = (yon: Yon, giris: number, l: number, mmr: number | null, liq: number): SkCanliDeger | null => {
  if (mmr === null || !(liq > 0)) return null;
  const i = yon === 'long' ? '-' : '+';
  return { etiket: t('sk.train.p08.seninki'), deger: `${fiyatHane(giris, 2)} × (1 ${i} 1/${l}) ÷ (1 ${i} ${oran(mmr)}) = ${fiyatHane(liq, 2)}` };
};
/** Kutunun ⓘ satırları — yalnız ŞİMDİKİ seçimle eşleşen önizlemeden; canlı yoksa boş (bölüm çizilmez). */
export const ikinciKatmanAcilis = (o: AcilisOnizlemesi, k: TasfiyeKurulumu): SkCanliDeger[] => {
  if (o.canli === null || o.tasfiyeFiyati === null) return [];
  const s = [teminatSatiri(usd(o.secim.teminat)), buyuklukSatiri(o.buyuklukP1x, o.secim.kaldirac), liqSatiri(o.tasfiyeFiyati)];
  if (o.mesafe) s.push(mesafeSatiri(o.mesafe));
  if (o.acilisUcretiP1x !== null) s.push({ etiket: t('sk.train.p08.karne.acilisUcreti'), deger: ucretMetni(o.acilisUcretiP1x) });
  const y = o.giris === null ? null : liqFormulu(o.secim.yon, o.giris, o.secim.kaldirac, k.mmr, o.tasfiyeFiyati);
  if (y) s.push(y);
  if (o.acilisUcretiP1x !== null) s.push({ etiket: ucretEtiketi(k), deger: ucretFormulu(o.buyuklukP1x, k.fee, o.acilisUcretiP1x) });
  return s;
};
/** Pozisyon başlığının ⓘ satırları (canlı değerler). Canlı yokken bölüm yok (KARAR 97: «LIVE VALUES» OFFLINE'da yalan olurdu). */
export const ikinciKatmanPozisyon = (g: Gorunur, canliVar: boolean, k: TasfiyeKurulumu): SkCanliDeger[] => {
  if (!canliVar) return [];
  const s = [teminatSatiri(para(g.teminatP1x)), buyuklukSatiri(g.buyuklukP1x, g.kaldirac), liqSatiri(g.tasfiyeFiyati)];
  if (g.mesafe) s.push(mesafeSatiri(g.mesafe));
  if (g.ucretP1x !== null) s.push({ etiket: ucretEtiketi(k), deger: ucretMetni(g.ucretP1x) });
  const y = liqFormulu(g.yon, g.giris, g.kaldirac, k.mmr, g.tasfiyeFiyati);
  if (y) s.push(y);
  return s;
};

// ── Satır sözleri ─────────────────────────────────────────────────────────

/** OPEN'ın tek sebep satırı (KARAR 97); önizleme gelmeden yalnız sönük tuş (sebep yok). */
export const beklemeMetni = (b: AcilisBeklemesi | null): string | null => {
  switch (b) {
    case 'cevrimdisi': return t('sk.train.p08.cevrimdisi');
    case 'reddedildi': return t('sk.train.tasfiye.red');
    case 'saatOturuyor': return t('sk.train.tasfiye.saatOturuyor');
    case 'yetersiz': return t('sk.train.p08.yetersiz');
    default: return null;
  }
};
/** Kaydırıcının not satırı (not yoksa dersin «büyüklük kalır» satırı, soluk). */
export const notMetni = (n: KaldiracNotu | null): { metin: string; rol: SkRol } => {
  if (n?.tur === 'reddedildi') return { metin: t('sk.train.tasfiye.red'), rol: 'amber' };
  if (n?.tur === 'kisildi') return { metin: `${t('sk.train.tasfiye.kisildi')} · ${kaldiracYazisi(n.kaldirac)}`, rol: 'amber' };
  return { metin: t('sk.train.p08.boyutSabit'), rol: 'soluk' };
};
/** Satırın durum satırı, tek öncelik: tasfiye ediliyor → fiyat akışı yok → < 1 ATR uyarısı (sunucunun `uyari`sı). */
export const durumSatiri = (g: Gorunur, canliVar: boolean, ara: AraHal | null): { metin: string; rol: SkRol } | null => {
  if (ara === 'tasfiyeEdiliyor') return { metin: t('sk.train.p08.tasfiyeEdiliyorSatir'), rol: 'zarar' };
  if (!canliVar) return { metin: t('sk.train.p08.akisYok'), rol: 'amber' };
  if (g.uyari === true) return { metin: t('sk.train.tasfiye.uyari'), rol: 'zarar' };
  return null;
};

// ── Kare 5 · son kapanış + karne (iOS `SKP08KarneSunum`) ───────────────────

export type KarneRolu = 'metin' | 'soluk' | 'veri' | 'zarar';
export type KarneSatiri = { etiket: string; deger: string; rol: KarneRolu; ek?: string };
export type SonKapanis = { baslik: string; sure: string; rozet: string; rozetRolu: KarneRolu; ozet: string; satirlar: KarneSatiri[] };

const sayiAl = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const metinAl = (v: unknown): string | null => (typeof v === 'string' ? v : null);
const p1xAl = (v: unknown): number | null => {
  const n = sayiAl(v);
  return n !== null && Number.isInteger(n) ? n : null;
};
/** Pilot `usd(-x)`: kayıp/ücret eksi işaretli; sıfır işaretsiz. İşaret METNE eklenir (sayı çevrilmez). */
export const eksiP1x = (p1x: number): string => (pnlRolu(p1x) === 'soluk' ? para(p1x) : `-${para(p1x)}`);

/**
 * X198 · döküm satırının rolü BASILAN değerden (iOS `SKP08KarneSunum.kayipRolu`; rol kuralı `pnlRolu` emsali): değer yok
 * («—») ya da sente sıfır («$0.00») → soluk; öteki → zarar. Ham P1X'in işaretine/varlığına bakılmaz.
 */
export const kayipRolu = (p1x: number | null): KarneRolu => (p1x === null || pnlRolu(p1x) === 'soluk' ? 'soluk' : 'zarar');
/** Kapanan pozisyonun kartı; `kapanis` tasfiye/oyuncu değilse `null`. `ucretOrani` dersin `FEE` sabiti. */
export const sonKapanis = (s: HamNesne, ucretOrani: number | null): SonKapanis | null => {
  const tur = metinAl(s.kapanis);
  if (tur !== 'tasfiye' && tur !== 'oyuncu') return null;
  const tasfiye = tur === 'tasfiye';
  const o = ucretOrani === null ? null : oran(ucretOrani);
  const ucretli = (p1x: number | null) => (p1x === null ? BOS : eksiP1x(p1x) + (o === null ? '' : ` · ${o}`));
  const satirlar: KarneSatiri[] = [];
  if (tasfiye) {
    // LKQGRXRH: fiyat kaybı + çıkış ücreti + kalan bakım = teminat; açılış ücreti bakiyeden (pilot :279-283).
    const brut = p1xAl(s.brutP1x);
    const [kalan, teminat] = [p1xAl(s.kalanBakimP1x), p1xAl(s.teminatP1x)];
    const [cikis, acilis] = [p1xAl(s.cikisUcretiP1x), p1xAl(s.acilisUcretiP1x)];
    satirlar.push(
      { etiket: t('sk.train.p08.karne.fiyatKaybi'), deger: brut === null ? BOS : para(brut), rol: kayipRolu(brut) },
      { etiket: t('sk.train.p08.karne.cikisUcreti'), deger: ucretli(cikis), rol: kayipRolu(cikis) },
      { etiket: t('sk.train.p08.karne.kalanBakim'), deger: kalan === null ? BOS : eksiP1x(kalan), rol: kayipRolu(kalan) },
      { etiket: t('sk.train.p08.karne.teminat'), deger: teminat === null ? BOS : eksiP1x(teminat), rol: kayipRolu(teminat) },
      { etiket: t('sk.train.p08.karne.acilisUcreti'), deger: ucretli(acilis), rol: kayipRolu(acilis) },
    );
  }
  const yon = metinAl(s.yon);
  const bb = (s.basaBas && typeof s.basaBas === 'object' ? s.basaBas : {}) as Nesne;
  const [h, y] = [sayiAl(bb.hareket), sayiAl(bb.yuzde)];
  let basaBas: string = BOS;
  let ek: string | undefined;
  if (h !== null && y !== null && yon !== null) {
    // Pilot :285 `(long ? '+' : '-') + '$' + fmt(d, 2) · pctS(p)` + ` · <span veri>fmt(atr, 2) ATR</span>` (Z1).
    basaBas = `${yon === 'long' ? '+' : '-'}${fiyatHane(h, 2)} · ${yuzdeSabit(y, dil(), 2)}`;
    const a = sayiAl(bb.atr);
    ek = a === null ? undefined : `${sayiMetni(a, dil(), { min: 2, max: 2 })} ATR`;
  }
  satirlar.push({ etiket: t('sk.train.ikiplan.basaBasHareketi'), deger: basaBas, rol: 'metin', ...(ek === undefined ? {} : { ek }) });
  const atr = (s.atr && typeof s.atr === 'object' ? s.atr : {}) as Nesne;
  const ar = metinAl(atr.aralik);
  const acilisAtr = sayiAl(atr.acilis);
  satirlar.push({
    etiket: tf('sk.train.p08.karne.acilistaAtr', ar === null ? BOS : kisaAralik(ar, dil())),
    deger: acilisAtr === null ? BOS : fiyatHane(acilisAtr, 2),
    rol: 'veri',
  });
  const l = sayiAl(s.kaldirac);
  const teminat = p1xAl(s.teminatP1x);
  const sure = sayiAl(s.sureMs);
  return {
    baslik: t('sk.train.p05.sonKapanis'),
    sure: sure === null ? BOS : gecen(sure / 1000),
    // KARAR 57: TR «likide» ailesi — Terminal pozisyon rozetiyle tek söz.
    rozet: tasfiye ? t('sk.m3.piyasa.pozisyon.likide') : t('sk.m3.piyasa.pozisyon.kapandi'),
    rozetRolu: tasfiye ? 'zarar' : 'soluk',
    ozet: `${yon === null ? BOS : t(yon === 'long' ? 'sk.terminal.long' : 'sk.terminal.short')} ${l === null ? BOS : kaldiracYazisi(l)} · ${teminat === null ? BOS : para(teminat)}`,
    satirlar,
  };
};

/** Karne bölümü: POSITIONS (sunucunun `pozisyon`u) · sefer IFLAS ise «Campaign over» (P02 iflas rolü). */
export const p08KarneSatirlari = (k: HamNesne): KarneSatiri[] => {
  const out: KarneSatiri[] = [];
  const n = sayiAl(k.pozisyon);
  if (n !== null) out.push({ etiket: t('sk.train.p08.karne.pozisyon'), deger: sayiMetni(n, dil(), { min: 0, max: 0 }), rol: 'metin' });
  if (metinAl(k.seferSonu) === 'IFLAS') out.push({ etiket: t('sk.train.p02.seferBitti'), deger: '', rol: 'zarar' });
  return out;
};
