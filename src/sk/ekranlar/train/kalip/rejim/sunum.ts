/**
 * TRAIN · kalıp `rejim` (P09 «Trend or Range») saf katmanı (R-8, React'sız) — iOS eşleri: `SKP09Saf` (P09-SAF bloğu,
 * `SKP09Parcalari.swift`) · `SKP09Sunum` · `SKTrainRejimGorunurDurumu` / `SKTrainRejimOnizlemeDTO` okuyucuları
 * (`SKTrainModelleri.swift`) · `SKP09KarneSunum` (P09-SAF bloğu, `SKP09Karnesi.swift`, kare 4–5). Web ikizi
 * `patterns/regime/{sunum,karne}.ts` (W-8 + X176).
 *
 * HESAP YOK (KARAR 61 · T1): kutu, ATR, konum, eşikler, ölçüler, `k`/`pencereMum`, sonuç ve doğru/yanlış (`olay.anahtar`),
 * karnenin her sayısı sunucunun (`gorunurDurum` · `onizleme` · `rejimEki.karne`). İstemci okur, seçer, biçimler. UYDURMA
 * YOK (KARAR 97): OFFLINE'da kilit kapalı, fiyat «—»; alan yoksa «—».
 */
import { seciliParaDili } from '../../../../para/sanalDolar';
import { sayiMetni, yuzdeSabit } from '../../../../sayi/sayi';
import { t, tf, cogulTf } from '../../dil';
import { oranYuzdesi } from '../../defter/sunum';
import type { CumleSatiri, RejimGorunurDurum, RejimOnizlemeDto, TurYeri } from '../../sozlesme/sunucu';
import { gorunurOku, onizlemeOku } from '../../tipler/rejim';
import { fiyatHane } from '../zamanaYayma/sunum';

export const BOS = '—';
const dil = seciliParaDili;
type Nesne = Record<string, unknown>;
const nesne = (v: unknown): Nesne | null => (v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as Nesne) : null);
const sayi = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const tam = (v: unknown): number | null => {
  const n = sayi(v);
  return n !== null && Number.isInteger(n) ? n : null;
};
const metin = (v: unknown): string | null => (typeof v === 'string' ? v : null);
const icinde = <T extends string>(liste: readonly T[], v: unknown): v is T => typeof v === 'string' && (liste as readonly string[]).includes(v);
/** Yokluğu `null` olan anahtar eksikse `null` yazılır (iOS `init?`/Decodable: yok = `nil`). */
const doldur = (o: Nesne, anahtarlar: readonly string[]): Nesne => {
  const c = { ...o };
  for (const k of anahtarlar) if (!(k in c) || c[k] === undefined) c[k] = null;
  return c;
};

// ── Model (Server `RejimGorunurDurumSemasi` / `RejimOnizlemeDtoSemasi`; iOS `SKTrainRejim*`) ──────────

export const KARARLAR = ['TREND', 'YATAY'] as const;
export type Karar = (typeof KARARLAR)[number];
export const DURUMLAR = ['run', 'range', 'trend', 'mixed', 'void'] as const;
export type Durum = (typeof DURUMLAR)[number];
export const YERLER = ['ICERIDE', 'UST', 'ALT'] as const;
export type Yer = (typeof YERLER)[number];
export type Konum = { yer: Yer; atr: number };
export const KILIT_NEDENLERI = ['MAXO', 'SPACE', 'HAZIR_DEGIL', 'TUR_DOLU', 'OFFLINE'] as const;
/** Bu build'in tanımadığı kilit nedeni (iOS `.bilinmeyen`): kilit kapalı kalır, sebep satırı yazılmaz. */
export type KilitNedeni = (typeof KILIT_NEDENLERI)[number] | 'bilinmeyen';
export type Bekliyor = 'PUANLANIYOR' | 'KAYIT_BEKLENIYOR';
export type Aralik = '15m' | '1h';

type HamOkuma = RejimGorunurDurum['okumalar'][number];
export type Okuma = Omit<HamOkuma, 'rejim' | 'st' | 'konum' | 'sonKonum'> & { rejim: Karar; st: Durum; konum: Konum | null; sonKonum: Konum | null };
export type Gorunur = {
  okumalar: Okuma[];
  sayac: { acik: number; puanlanan: number; dogru: number; serbest: number | null };
  turYeri: TurYeri | null;
  bekliyor: Bekliyor | null;
  canli: { fiyat: number; zamanMs: number } | null;
};
export type Onizleme = Omit<RejimOnizlemeDto, 'neden'> & { neden: KilitNedeni | null };
export type Kutu = NonNullable<RejimOnizlemeDto['kutu']>;

const OKUMA_NULL = ['konum', 'sonKonum', 'sonKapanis', 'resT', 'endClose', 'olay'] as const;
const GORUNUR_NULL = ['turYeri', 'bekliyor', 'canli'] as const;
const ONIZLEME_NULL = ['kutu', 'atr', 'neden', 'kalanMum', 'sonrakiKilitMs', 'canli'] as const;
/** iOS `Konum(h)`: tanınmayan yer ya da eksi uzaklık konum değildir (okuma kalır, satır «—»). */
const konumOku = (v: unknown): Konum | null => {
  const o = nesne(v);
  const a = sayi(o?.atr);
  return o && icinde(YERLER, o.yer) && a !== null && a >= 0 ? { yer: o.yer, atr: a } : null;
};
/** iOS `SKTrainCanliFiyat(h)` / `SKTrainTurYeri(h)`: bozuk isteğe bağlı parça yok sayılır, durum bozulmaz. */
const canliOku = (v: unknown) => {
  const o = nesne(v);
  const f = sayi(o?.fiyat);
  const z = sayi(o?.zamanMs);
  return f !== null && z !== null ? { fiyat: f, zamanMs: z } : null;
};
const turYeriOku = (v: unknown): TurYeri | null => {
  const o = nesne(v);
  const a = tam(o?.turNo);
  const b = tam(o?.yer);
  return a !== null && b !== null ? { turNo: a, yer: b } : null;
};

/**
 * P09 turunun `gorunurDurum`u (iOS `SKTrainRejimGorunurDurumu.init?`): üretilmiş okuyucu + iOS'un retleri — tanınmayan
 * karar ya da durum kodu, `n < 1`, `pencereMum < 1` ya da tam olmayan sayı → BÜTÜN durum `null` (yarım liste yok);
 * `sayac.serbest` yoksa `null` («x OF 3 FREE» satırı çizilmez, istemci MAXO − açık hesaplamaz).
 */
export const gorunurDurumu = (v: unknown): Gorunur | null => {
  const ham = nesne(v);
  if (!ham || !Array.isArray(ham.okumalar)) return null;
  const sayac = nesne(ham.sayac);
  if (!sayac) return null;
  const okumalar: Nesne[] = [];
  for (const x of ham.okumalar) {
    const o = nesne(x);
    if (!o) return null;
    okumalar.push(doldur({ ...o, konum: konumOku(o.konum), sonKonum: konumOku(o.sonKonum) }, OKUMA_NULL));
  }
  const serbest = tam(sayac.serbest);
  const o = doldur({ ...ham, okumalar, sayac: { ...sayac, serbest: serbest ?? 0 }, turYeri: turYeriOku(ham.turYeri), canli: canliOku(ham.canli) }, GORUNUR_NULL);
  if (o.bekliyor !== null && !icinde(['PUANLANIYOR', 'KAYIT_BEKLENIYOR'] as const, o.bekliyor)) o.bekliyor = null;
  const g = gorunurOku(o);
  if (!g) return null;
  for (const z of g.okumalar) {
    if (!icinde(KARARLAR, z.rejim) || !icinde(DURUMLAR, z.st) || !Number.isInteger(z.n) || z.n < 1 || !Number.isInteger(z.k)
      || !Number.isInteger(z.pencereMum) || z.pencereMum < 1 || !Number.isInteger(z.sahte)) return null;
  }
  if (!Number.isInteger(g.sayac.acik) || !Number.isInteger(g.sayac.puanlanan) || !Number.isInteger(g.sayac.dogru)) return null;
  return { ...g, okumalar: g.okumalar as Okuma[], sayac: { ...g.sayac, serbest }, bekliyor: g.bekliyor as Bekliyor | null };
};

/** `GET /sefer/:id/onizleme` (iOS `SKTrainRejimOnizlemeDTO`): yok = `null`; tanınmayan kilit nedeni → `bilinmeyen`. */
export const onizlemeDurumu = (v: unknown): Onizleme | null => {
  const ham = nesne(v);
  if (!ham || ham.kalip !== 'rejim') return null;
  const p = onizlemeOku(doldur(ham, ONIZLEME_NULL));
  if (!p) return null;
  if (p.kalanMum !== null && !Number.isInteger(p.kalanMum)) return null;
  return { ...p, neden: p.neden === null ? null : icinde(KILIT_NEDENLERI, p.neden) ? p.neden : 'bilinmeyen' };
};

// ═══ SKP09Saf ═══════════════════════════════════════════════════════════════

/** Kilitten önceki kutunun bant kimliği; kilitli okumalar kendi kimliğini taşır. */
export const TASLAK_BANDI = 'train.p09.taslak';

/** Süren okuma (pilot `isAct`): yalnız `run`. */
export const suruyor = (o: Pick<Okuma, 'st'>): boolean => o.st === 'run';

/** Doğru mu — SUNUCUNUN olay cümlesinden (`train:p09.olay.<st>.dogru|yanlis`); süren, KARARSIZ, VOID `null`. */
export const dogru = (o: Pick<Okuma, 'olay'>): boolean | null => {
  const a = o.olay?.anahtar;
  if (a === null || a === undefined) return null;
  if (a.endsWith('.dogru')) return true;
  if (a.endsWith('.yanlis')) return false;
  return null;
};

/** Liste (pilot `listCalls`): süren okumalar `n` sırasıyla, sonra sonuçlananlar en yeni sonuçtan; en çok 3. */
export const liste = (zs: readonly Okuma[]): Okuma[] => {
  const suren = zs.filter(suruyor).sort((a, b) => a.n - b.n);
  const biten = zs.filter(z => !suruyor(z)).sort((a, b) => (b.resT ?? 0) - (a.resT ?? 0));
  return [...suren, ...biten].slice(0, 3);
};

const enBuyuk = (xs: readonly Okuma[], k: (z: Okuma) => number): Okuma | null =>
  xs.reduce<Okuma | null>((m, z) => (m === null || k(z) > k(m) ? z : m), null);
/** Kare 3'ün okuması (pilot `focusCall`): en son kilitlenen süren okuma; yoksa en son sonuçlanan. */
export const odak = (zs: readonly Okuma[]): Okuma | null =>
  enBuyuk(zs.filter(suruyor), z => z.lockT) ?? enBuyuk(zs.filter(z => !suruyor(z)), z => z.resT ?? 0);

/**
 * Kilit kapalıysa sebebi (ara hâl 2); açıksa `null`. Önizleme yoksa: ilk yüklemede `bekliyor` (satır yok, tuş bekler);
 * önizleme isteği düştüyse OFFLINE.
 */
export type Sebep = { tur: 'kapi'; neden: KilitNedeni; kalanMum: number | null; sonrakiKilitMs: number | null } | { tur: 'bekliyor' };
export const sebep = (o: Onizleme | null, okunamadi: boolean): Sebep | null => {
  if (!o) return okunamadi ? { tur: 'kapi', neden: 'OFFLINE', kalanMum: null, sonrakiKilitMs: null } : { tur: 'bekliyor' };
  if (o.kilitAcik && o.kutu !== null && o.atr !== null) return null;
  return { tur: 'kapi', neden: o.neden ?? 'HAZIR_DEGIL', kalanMum: o.kalanMum, sonrakiKilitMs: o.sonrakiKilitMs };
};

/**
 * d1 Z3 · P10 KUYRUK K8: önizlemeye sunucu cevap verdi ama okunamadı — 429 `sinirli` · öteki 4xx `istekReddi` · 5xx
 * `sunucu` (OFFLINE değil, KARAR 97). iOS `SKP09Saf.sunucuHatasi(durum:)`.
 */
export type SunucuHatasi = 'sinirli' | 'istekReddi' | 'sunucu';
export const sunucuHatasi = (durum: number): SunucuHatasi => {
  if (durum === 429) return 'sinirli';
  if (durum >= 400 && durum <= 499) return 'istekReddi';
  return 'sunucu';
};

/** `POST /sefer/:id/tur` kararı `{rejim, kutuSonMumMs}` — ekranda görülen kutunun son mumu (S7: görülen = kilitlenen). */
export const kilitGovdesi = (r: Karar, o: Onizleme | null): { rejim: Karar; kutuSonMumMs: number } | null => {
  const k = o?.kutu;
  if (!k || o?.kilitAcik !== true) return null;
  return { rejim: r, kutuSonMumMs: k.sonMumMs };
};

/** Grafik aralığının bar zamanı (`15m` · `1h`, sunucunun `baslangic`ı); başka aralık `null`. */
export const bar = (b: Kutu['baslangic'], aralik: string): number | null => (aralik === '15m' ? b['15m'] : aralik === '1h' ? b['1h'] : null);

/**
 * Grafik bantları: kilitten önce taslak kutu (etiket «LAST 4H», sunucunun kutusu) + süren okumaların kutuları. Başlangıç
 * sunucunun bar zamanından (`baslangic[aralık]`, O6); istemci bölmez. `ms → sn` birim çevirisidir.
 */
export type Bant = { id: string; ust: number; alt: number; baslangicSn: number | null; taslak: boolean };
export const bantlar = (o: Onizleme | null, zs: readonly Okuma[], aralik: string, cevrimdisi: boolean): Bant[] => {
  const sn = (ms: number | null) => (ms === null ? null : ms / 1_000);
  const b: Bant[] = zs
    .filter(suruyor)
    .sort((a, c) => a.n - c.n)
    .map(z => ({ id: `train.p09.okuma.${z.id}`, ust: z.ust, alt: z.alt, baslangicSn: sn(bar(z.baslangic, aralik)), taslak: false }));
  const k = o?.kutu;
  if (!cevrimdisi && k) b.push({ id: TASLAK_BANDI, ust: k.ust, alt: k.alt, baslangicSn: sn(bar(k.baslangic, aralik)), taslak: true });
  return b;
};
/** iOS `bant(_:)`: taslak .09, kilitli okuma .16 (veri rolü). */
export const bantOpakligi = (b: Pick<Bant, 'taslak'>): number => (b.taslak ? 0.09 : 0.16);

/** Olay farkının izi: okuma kimliği → durum. Açılışta `null` (eski olay çalmaz, KARAR 143 «yalnız taze olay»). */
export const iz = (zs: readonly Okuma[]): Record<string, Durum> => {
  const s: Record<string, Durum> = {};
  for (const z of zs) if (!(z.id in s)) s[z.id] = z.st;
  return s;
};
/** Süren → sonuç geçişleri (sunucunun `rejimGecisleri` aynası): önceki izde `run` olup şimdi sonuçlananlar. */
export const yeniSonuclar = (eski: Readonly<Record<string, Durum>> | null, yeni: readonly Okuma[]): Okuma[] =>
  eski === null ? [] : yeni.filter(z => !suruyor(z) && eski[z.id] === 'run');
/** Tostu söylenecek olay: yeni sonuçların `resT`'si en büyüğü. */
export const sonOlay = (zs: readonly Okuma[]): Okuma | null => enBuyuk(zs, z => z.resT ?? 0);

/** Olay sesi (KARAR 143 · P04 tablosu): doğru `win` · yanlış `loss` · KARARSIZ / VOID `dismiss`. */
export type Ses = 'kazanc' | 'kayip' | 'soluk';
export const ses = (o: Pick<Okuma, 'olay'>): Ses => {
  const d = dogru(o);
  return d === true ? 'kazanc' : d === false ? 'kayip' : 'soluk';
};

/** Önizleme bir sonraki 15m kapanışında bir kez tazelenir (`sonrakiKapanisMs`, sunucunun anı); bekleme ≥ 1 sn. */
export const tazelemeBeklemesi = (sonrakiKapanisMs: number, simdiMs: number, gecikmeSn: number): number =>
  Math.max(1, (sonrakiKapanisMs - simdiMs) / 1_000) + Math.max(0, gecikmeSn);

// ═══ SKP09Sunum (biçim) ═════════════════════════════════════════════════════

const sayi0 = (n: number): string => sayiMetni(n, dil(), { min: 0, max: 0 });
const sayi2 = (n: number): string => sayiMetni(n, dil(), { min: 2, max: 2 });
/** Sayım (iOS `SKSayi.sayi(_, hane: 0)`). */
export const sayimMetni = sayi0;
/** Kutunun kenarları «$alt – üst» (pilot `$f0(lo) – f0(hi)`). */
export const kutuMetni = (ust: number, alt: number): string => `${fiyatHane(alt, 0)} – ${sayi0(ust)}`;
export const fiyatMetni = (f: number | null | undefined): string => (f === null || f === undefined ? BOS : fiyatHane(f, 0));
export const atrMetni = (a: number): string => `${sayi2(a)} ATR`;
/** YÖN PAYI: sunucunun 0…1 payı tam yüzde (iOS `SKSayi.bps(yonPayi * 10_000, hane: 0...0)`; oran → yüzde birim çevirisi). */
export const payMetni = (p: number): string => yuzdeSabit(oranYuzdesi(p), dil(), 0);

/** Konum satırı (pilot `posTxt`): İÇERİDE · «+x ATR» · «-x ATR»; yoksa «—» (OFFLINE / kayıt bekleniyor). */
export const konumMetni = (k: Konum | null): string => {
  if (!k) return BOS;
  if (k.yer === 'ICERIDE') return t('sk.train.p09.konum.ICERIDE');
  return tf(k.yer === 'UST' ? 'sk.train.p09.konum.UST' : 'sk.train.p09.konum.ALT', sayi2(k.atr));
};
export const kararMetni = (r: Karar): string => t(r === 'TREND' ? 'sk.train.p09.karar.TREND' : 'sk.train.p09.karar.YATAY');
/** iOS `SKTrainRejimDurumu.metinAnahtari`: `sk.train.p09.durum.<kod>`. */
export const durumMetni = (s: Durum): string => t(`sk.train.p09.durum.${s}`);

/** Sunucu anı (ms) → cihazın saatinde «HH:mm» (pilot `hm`); yalnız gösterim. */
export const saatMetni = (ms: number): string => {
  const d = new Date(ms);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getHours())}:${p(d.getMinutes())}`;
};

/**
 * Kilit sebebi satırı (ara hâl 2). SPACE çoğul, sunucunun kalan mumuyla; sayı yoksa satır yok (sahte sayı yok), geri sayım
 * yine sunucunun anından. Tanınmayan neden → satır yok (kilit kapalı kalır).
 */
export const sebepMetni = (s: Sebep): string | null => {
  if (s.tur === 'bekliyor') return null;
  switch (s.neden) {
    case 'MAXO': return t('sk.train.p09.kilit.MAXO');
    case 'SPACE': return s.kalanMum === null ? null : cogulTf('sk.train.p09.kilit.SPACE', s.kalanMum, sayi0(s.kalanMum));
    case 'HAZIR_DEGIL': return t('sk.train.p09.kilit.HAZIR_DEGIL');
    case 'TUR_DOLU': return t('sk.train.p09.kilit.TUR_DOLU');
    case 'OFFLINE': return t('sk.train.p09.kilit.OFFLINE');
    default: return null;
  }
};
/** Geri sayım «mm:ss» (sunucunun anına, yukarı yuvarlı, sıfırın altına inmez). */
export const kalanMetni = (hedefMs: number, simdiMs: number): string => {
  const s = Math.max(0, Math.ceil((hedefMs - simdiMs) / 1_000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};
/** Geri sayım yalnız SPACE'te, sunucunun sonraki kilit anıyla. */
export const spaceHedefi = (s: Sebep | null): number | null => (s?.tur === 'kapi' && s.neden === 'SPACE' ? s.sonrakiKilitMs : null);

/** Kare 1 sayacı (pilot `OPEN READS n/3 · SCORED · READ RIGHT r/n`); sefer/tur yoksa «—». READ RIGHT yalnız puanlanan varken. */
export type Sayac = { acik: number; puanlanan: number; dogru: number };
export const sayacHucreleri = (c: Sayac | null, maxo: number | null): [string, string, string] => [
  c && maxo !== null ? `${sayi0(c.acik)} / ${sayi0(maxo)}` : BOS,
  c ? sayi0(c.puanlanan) : BOS,
  c && c.puanlanan > 0 ? `${sayi0(c.dogru)} / ${sayi0(c.puanlanan)}` : BOS,
];
/** «x OF 3 FREE» — yalnız sunucunun `sayac.serbest`i ve dersin MAXO'su varken. */
export const yuvaMetni = (serbest: number | null, maxo: number | null): string | null =>
  serbest === null || maxo === null ? null : tf('sk.train.p09.yuva', sayi0(serbest), sayi0(maxo));

/** Liste satırının süren hücresi: pencere açılmadan BAŞLAR hh:mm, sonra «k/16 · konum». */
export const surenHucresi = (z: Okuma, simdiMs: number): string =>
  z.k < 1 && simdiMs < z.winStart ? tf('sk.train.p09.basliyor', saatMetni(z.winStart)) : `${z.k}/${z.pencereMum} · ${konumMetni(z.konum)}`;
/** Pencere çubuğunun dolu payı (iki sayı da sunucunun; genişlik yalnız çizim). */
export const pencerePayi = (k: number, boy: number): number => Math.min(k, boy) / Math.max(1, boy);

/** Sonuç rolü TEK tablo (rozet + PENCERE sayısı, d1 D2): renk yalnız doğruluktan; TREND/YATAY sonucun adıdır. */
export type SonucRolu = 'kazanc' | 'zarar' | 'veri' | 'soluk';
export const sonucRolu = (z: Pick<Okuma, 'olay' | 'st'>): SonucRolu => {
  const d = dogru(z);
  if (d === true) return 'kazanc';
  if (d === false) return 'zarar';
  return suruyor(z) ? 'veri' : 'soluk';
};

/** Ders sabitleri: SYM (piyasa sembolü grafik okur) · MAXO. */
export type Sabitler = Readonly<Record<string, { deger: unknown } | undefined>>;
export const maxoOku = (s: Sabitler): number | null => tam(s.MAXO?.deger);

// ═══ SKP09KarneSunum (kare 4 · kare 5) ═════════════════════════════════════

export type KarneRolu = 'metin' | 'soluk' | 'veri' | 'kazanc' | 'zarar' | 'vurgu';
export type Hucre = { metin: string; rol: KarneRolu };
export type KarneSatiri = { etiket: string; deger: string; rol: KarneRolu };
export type OkumaSatiri = { no: Hucre; okuma: Hucre; kutu: Hucre; sonuc: Hucre; isaret: Hucre };
export type TurKarnesi = {
  /** `ROUND 2 · 1/3 CLOSED` · `NO ROUND YET`. */
  baslik: string;
  okumalar: OkumaSatiri[];
  sayilar: KarneSatiri[];
  /** DAILY STREAK · VOID · NO DATA · OPEN · «—». */
  rozet: Hucre;
  /** Rozetin altındaki satır; SERI'de gold yoksa `null` (seri satırı ödülden). */
  aciklama: string | null;
  tumTurlar: string;
};
export type DersKarnesi = { baslik: string; dogru: Hucre; sayilar: KarneSatiri[]; bos: string | null };

const b1 = (n: number): string => sayiMetni(n, dil(), { min: 1, max: 1 });
/** Katalogda olan söz; yoksa `null` (anahtar adı ya da boş metin basılmaz). */
const katalogdan = (anahtar: string): string | null => {
  const m = t(anahtar);
  return m === '' || m === anahtar ? null : m;
};
export const SERI_SATIRI = 'sk.train.p09.seriSatiri';
export const SURESI_DOLDU = 'sk.train.durum.suresiDoldu';
export const SURE_KAPANDI = 'sk.train.p09.sure.kapandi';

/** Sonuç rozeti: söz sonucun ADI (pilot `stTxt`), renk YALNIZ doğruluktan (AÇIK-2). */
export const karneDurumu = (st: string, d: unknown): Hucre => {
  const ad: Record<string, string> = {
    run: 'sk.train.p09.durum.run', trend: 'sk.train.p09.durum.trend', range: 'sk.train.p09.durum.range',
    mixed: 'sk.train.p09.durum.mixed', void: 'sk.train.p09.durum.void',
  };
  if (!(st in ad)) return { metin: BOS, rol: 'soluk' };
  return { metin: t(ad[st]), rol: d === true ? 'kazanc' : d === false ? 'zarar' : st === 'run' ? 'veri' : 'soluk' };
};
/** DOĞRU OKUMA: kazanç rengi yalnız en az bir doğru okuma varken («0 / 1» yeşil değil). */
export const dogruRolu = (d: number | null): KarneRolu => (d !== null && d > 0 ? 'kazanc' : 'metin');
/** Pilot `mark`: doğru · yanlış · puansız «—» (sözcükle; ham ✓/✗ glifi yok). */
export const isaret = (v: unknown): Hucre =>
  v === true ? { metin: t('sk.train.p09.dogru'), rol: 'kazanc' } : v === false ? { metin: t('sk.train.p09.yanlis'), rol: 'zarar' } : { metin: BOS, rol: 'soluk' };

/** Pilot SERI satırı yalnız seferin gerçek gold ödülü VE katalog sözü birlikteyken; biri yoksa `null`. */
export const seriSatiri = (gold: number | null): string | null => (gold === null ? null : katalogdan(SERI_SATIRI));

/** S-P09-4 sebep satırı (`tur.sureSatiri` = `{anahtar: train:p09.sure.kapandi, degerler: {p1, p2}}`); eksikse `null`. */
export const sureSatiri = (c: Nesne | null): string | null => {
  if (!c || metin(c.anahtar) !== 'train:p09.sure.kapandi') return null;
  const sablon = katalogdan(SURE_KAPANDI);
  if (!sablon) return null;
  const d = nesne(c.degerler);
  const deger = (ad: string): string | null => {
    const v = nesne(d?.[ad]);
    const x = sayi(v?.deger);
    return x === null ? null : sayiMetni(x, dil(), { min: tam(v?.ondalik) ?? 0, max: tam(v?.ondalik) ?? 0 });
  };
  const p1 = deger('p1');
  const p2 = deger('p2');
  return p1 === null || p2 === null ? null : tf(SURE_KAPANDI, p1, p2);
};

/** Z1: P09 sefer sürerken karne yalnız seferde en az bir okuma varken (sayı sunucunun `tur.okunan`ı). */
export const okumaVar = (k: unknown): boolean => {
  const n = sayi(nesne(nesne(k)?.tur)?.okunan);
  return n !== null && n > 0;
};

/** Kare 4. `k` karnenin tamamı (`tur` · `ders`); `gold` seferin ödülü (karnede yok). */
export const turKarnesi = (k: unknown, gold: number | null): TurKarnesi => {
  const kn = nesne(k);
  const tk = nesne(kn?.tur) ?? {};
  const tum = nesne(nesne(kn?.ders)?.tum) ?? {};
  // Pilot `real = all.length > 0`: oyuncunun hiç okuması yoksa her değer «—».
  const gercek = (sayi(tk.okunan) ?? 0) > 0;
  const n = (x: number | null) => (gercek && x !== null ? sayi0(x) : BOS);
  const oran = (a: number | null, b: number | null) => (gercek && a !== null && b !== null && b > 0 ? `${sayi0(a)} / ${sayi0(b)}` : BOS);
  const yer = sayi(tk.yer);
  const kapanan = sayi(tk.kapanan);
  const boyu = sayi(tk.boyu);
  const baslik = gercek && yer !== null && kapanan !== null && boyu !== null
    ? tf('sk.train.p09.tur', sayi0(yer), sayi0(kapanan), sayi0(boyu))
    : t('sk.train.p09.henuzTurYok');
  const okumalar: OkumaSatiri[] = (Array.isArray(tk.okumalar) ? tk.okumalar : []).flatMap((v): OkumaSatiri[] => {
    const z = nesne(v) ?? {};
    const no = sayi(z.n);
    const st = metin(z.st);
    if (no === null || st === null) return [];
    const karar = metin(z.rejim);
    const yk = sayi(z.yukseklikAtr);
    return [{
      no: { metin: `#${sayi0(no)}`, rol: st === 'run' ? 'veri' : 'soluk' },
      okuma: { metin: karar === 'TREND' ? t('sk.train.p09.karar.TREND') : karar === 'YATAY' ? t('sk.train.p09.karar.YATAY') : BOS, rol: 'soluk' },
      kutu: { metin: yk === null ? BOS : b1(yk), rol: 'metin' },
      sonuc: karneDurumu(st, z.dogru),
      isaret: isaret(z.dogru),
    }];
  });
  const isabet = nesne(tk.isabet) ?? {};
  const tr = nesne(isabet.trend) ?? {};
  const ya = nesne(isabet.yatay) ?? {};
  const atrOrt = sayi(tk.atrOrt);
  const sayilar: KarneSatiri[] = [
    { etiket: t('sk.train.p09.okunan'), deger: n(sayi(tk.okunan)), rol: 'metin' },
    { etiket: t('sk.train.p09.puanlanan'), deger: n(sayi(tk.puanlanan)), rol: 'metin' },
    { etiket: t('sk.train.p09.dogruOkuma'), deger: oran(sayi(tk.dogru), sayi(tk.puanlanan)), rol: dogruRolu(sayi(tk.dogru)) },
    { etiket: t('sk.train.p09.isabet.trend'), deger: oran(sayi(tr.dogru), sayi(tr.toplam)), rol: 'metin' },
    { etiket: t('sk.train.p09.isabet.yatay'), deger: oran(sayi(ya.dogru), sayi(ya.toplam)), rol: 'metin' },
    { etiket: t('sk.train.p09.atrOrt'), deger: gercek && atrOrt !== null ? fiyatHane(atrOrt, 2) : BOS, rol: 'veri' },
  ];
  let rozet: Hucre;
  let aciklama: string | null;
  switch (gercek ? metin(tk.rozet) : null) {
    case 'SERI':
      rozet = { metin: t('sk.train.etiket.seri'), rol: 'kazanc' };
      aciklama = seriSatiri(gold);
      break;
    case 'VOID':
      rozet = { metin: t('sk.train.p09.durum.void'), rol: 'vurgu' };
      aciklama = t('sk.train.p09.seriYok');
      break;
    case 'ACIK':
      rozet = { metin: t('sk.train.p09.acik'), rol: 'soluk' };
      aciklama = t('sk.train.p09.turKapanir');
      break;
    case 'SURESI_DOLDU':
      // I-P09c · EXPIRE §2.5: söz ve satır Server'da doğar; aynada yokken rozet «—», satır yok.
      rozet = { metin: katalogdan(SURESI_DOLDU) ?? BOS, rol: 'soluk' };
      aciklama = sureSatiri(nesne(tk.sureSatiri));
      break;
    default:
      // Okuma yokken pilotun boş hâli; okuma varken tanınmayan rozet: «—», satır yok.
      rozet = { metin: BOS, rol: 'soluk' };
      aciklama = gercek ? null : t('sk.train.p09.turKapanir');
  }
  const o = sayi(tum.okunan);
  const p = sayi(tum.puanlanan);
  const d = sayi(tum.dogru);
  const tumTurlar = o !== null && o > 0 && p !== null && d !== null ? tf('sk.train.p09.tumTurlarSatir', sayi0(o), sayi0(p), sayi0(d)) : BOS;
  return { baslik, okumalar, sayilar, rozet, aciklama, tumTurlar };
};

/** Kare 5. `hazir` sunucunun (≥ 3 puanlanan okuma); hazır değilse dört satır da «—» (pilot boş hâli). */
export const dersKarnesi = (k: unknown): DersKarnesi => {
  const d = nesne(nesne(k)?.ders) ?? {};
  const bitis = nesne(d.bitis) ?? {};
  const puanlanan = sayi(d.puanlanan);
  const hazir = d.hazir === true;
  const n = (x: number | null) => (hazir && x !== null ? sayi0(x) : BOS);
  const pMetin = puanlanan === null ? BOS : sayi0(puanlanan);
  const a = sayi(d.dogru);
  const atrOrt = sayi(d.atrOrt);
  return {
    baslik: hazir && puanlanan !== null ? cogulTf('sk.train.p09.cumleSonra', puanlanan, pMetin) : t('sk.train.p09.sonuclar'),
    dogru: hazir && a !== null && puanlanan !== null ? { metin: `${sayi0(a)} / ${sayi0(puanlanan)}`, rol: dogruRolu(a) } : { metin: BOS, rol: 'soluk' },
    sayilar: [
      { etiket: t('sk.train.p09.kutudaBiten'), deger: n(sayi(bitis.yatay)), rol: 'metin' },
      { etiket: t('sk.train.p09.kutudanCikan'), deger: n(sayi(bitis.trend)), rol: 'metin' },
      { etiket: t('sk.train.p09.durum.mixed'), deger: n(sayi(bitis.kararsiz)), rol: 'metin' },
      { etiket: t('sk.train.p09.atrOrt'), deger: hazir && atrOrt !== null ? fiyatHane(atrOrt, 2) : BOS, rol: 'veri' },
    ],
    bos: hazir ? null : tf('sk.train.p09.cumleBos', pMetin),
  };
};

export type { CumleSatiri };
