/**
 * TRAIN · P10 «Correlation: moving together» (kalıp `ikili`) saf katmanı (R-10) — iOS ikizi (02ef7a50):
 *   · `SKP10Saf` (`SKP10Parcalari.swift` P10-SAF bloğu): okuyucular, ara hâl sırası, kilit gövdesi, sürgü sınırı, pencere
 *     dikeyleri ve tarihi, saat, ölçek konumu, odak, şerit çifti / sayacı / rozet coini, fiyat satırı, olay izi, ses.
 *   · `SKP10Sunum`: korelasyon «+0.62», çift «BTC/PAXG», bölge sözü ve rolü, sebep satırı.
 *   · `SKP10KarneSunum` (`SKP10Karnesi.swift` P10-SAF bloğu): kare 4 (tablo + defter + oran) · kare 5 (tur karnesi) ·
 *     `defterGorunur` · `tahminVar` · `sureSatiri` · `saatMetni`.
 * HESAP YOK (KARAR 61): her sayı sunucunun (`gorunurDurum` · önizleme · karne); burada yalnız seçim, sıralama, biçim.
 * İstemcinin tek sayısı oyuncunun girdisi: tahmin = adım × STEP (gösterim). Saat ve dilim parametredir (React yok).
 */
import { seciliParaDili } from '../../../../para/sanalDolar';
import { sayiMetni } from '../../../../sayi/sayi';
import { cogulTf, t, tf } from '../../dil';
import type { CumleSatiri, IkiliCanli, IkiliGorunurDurum, IkiliOnizlemeDto, IkiliOlcum, TurYeri } from '../../sozlesme/sunucu';
import { gorunurOku, onizlemeOku } from '../../tipler/ikili';
import type { TrainHatasi } from '../../servis';
import type { SkRol } from '../../../../ekran/tema';

type Nesne = Record<string, unknown>;
const nesne = (v: unknown): Nesne | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Nesne) : null);
const sayi = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const metin = (v: unknown): string | null => (typeof v === 'string' ? v : null);
const dil = () => seciliParaDili();

// ═══ Sayımlar (Server `IKILI_*`; iOS `SKTrainIkili*`) ═══════════════════════════

export const BOLGELER = ['BIRLIKTE', 'GEVSEK', 'TERS'] as const;
export type Bolge = (typeof BOLGELER)[number];
export const DURUMLAR = ['bekliyor', 'olculdu', 'void'] as const;
export type Durum = (typeof DURUMLAR)[number];
export const EKSIK_SERILER = ['a', 'b', 'ikisi'] as const;
export type EksikSeri = (typeof EKSIK_SERILER)[number];
export const KILIT_NEDENLERI = ['AYNI_COIN', 'BEKLEYEN_VAR', 'TUR_DOLU', 'OFFLINE'] as const;
export type KilitNedeni = (typeof KILIT_NEDENLERI)[number] | 'bilinmeyen';
const icinde = <T extends string>(l: readonly T[], v: unknown): v is T => typeof v === 'string' && (l as readonly string[]).includes(v);

// ═══ Okuyucular (üretilmiş sözleşme + iOS'un reddettikleri) ══════════════════════

export type Olcum = IkiliOlcum;
export type Tahmin = {
  id: string; n: number; a: string; b: string; pencereMs: number; kilitMs: number; tahminAdim: number; tahmin: number;
  deneme: number; st: Durum; olcum: Olcum | null; bolge: Bolge | null; tahminBolge: Bolge; isabet: boolean | null;
  fark: number | null; eksikSeri: EksikSeri | null; olay: CumleSatiri | null;
};
export type Sayac = { olculen: number; boyu: number; isabet: number; sonCift: { a: string; b: string } | null; sonOlcum: number | null };
export type Gorunur = { tahminler: Tahmin[]; sayac: Sayac; turYeri: TurYeri | null; canli: IkiliCanli | null };
export type Onizleme = Omit<IkiliOnizlemeDto, 'eksik' | 'neden'> & { eksik: EksikSeri | null; neden: KilitNedeni | null };

/** Eksik nullable alan `null` sayılır (iOS `decodeIfPresent` / `SKHamJSON.bos`). */
const doldur = (o: Nesne, alanlar: readonly string[]): Nesne => {
  const x: Nesne = { ...o };
  for (const a of alanlar) if (x[a] === undefined) x[a] = null;
  return x;
};
const TAHMIN_NULL = ['olcum', 'bolge', 'isabet', 'fark', 'eksikSeri', 'olay'] as const;

/**
 * `TurDto.gorunurDurum` → P10 görünür durumu (iOS `SKTrainIkiliGorunurDurumu.init?`). Bir tahmin çözülemezse bütün durum
 * `null` (yarım liste yok): bilinmeyen `st` / `tahminBolge`, dolu ama çözülemeyen `olcum` / `bolge` / `eksikSeri`, n < 1,
 * `boyu` < 1. Bilinmeyen `canli` ya da `turYeri` dalı `null` (sayılmaz).
 */
export const gorunurDurumu = (v: unknown): Gorunur | null => {
  const ham = nesne(v);
  if (!ham || !Array.isArray(ham.tahminler)) return null;
  const sayac = nesne(ham.sayac);
  if (!sayac) return null;
  const ts: Nesne[] = [];
  for (const x of ham.tahminler) {
    const o = nesne(x);
    if (!o) return null;
    ts.push(doldur(o, TAHMIN_NULL));
  }
  const g = gorunurOku({
    ...ham,
    tahminler: ts,
    sayac: doldur(sayac, ['sonCift', 'sonOlcum']),
    turYeri: ham.turYeri ?? null,
    canli: ham.canli ?? null,
  }) as IkiliGorunurDurum | null;
  if (!g || g.sayac.boyu < 1) return null;
  for (const x of g.tahminler) {
    if (x.n < 1 || !icinde(DURUMLAR, x.st) || !icinde(BOLGELER, x.tahminBolge)) return null;
    if (x.bolge !== null && !icinde(BOLGELER, x.bolge)) return null;
    if (x.eksikSeri !== null && !icinde(EKSIK_SERILER, x.eksikSeri)) return null;
  }
  return g as unknown as Gorunur;
};

/** `GET /sefer/:id/onizleme?a=&b=` (S-P10-1): bilinmeyen `eksik` → `null` (ara hâl 2 dürüst), bilinmeyen `neden` → `bilinmeyen`. */
export const onizlemeDurumu = (v: unknown): Onizleme | null => {
  const ham = nesne(v);
  if (!ham || ham.kalip !== 'ikili') return null;
  const p = onizlemeOku(doldur(ham, ['seri', 'eksik', 'neden']));
  if (!p) return null;
  return {
    ...p,
    eksik: icinde(EKSIK_SERILER, p.eksik) ? p.eksik : null,
    neden: p.neden === null ? null : icinde(KILIT_NEDENLERI, p.neden) ? p.neden : 'bilinmeyen',
  };
};

/** Önizleme isteğinin hâli: veri · OFFLINE (ulaşılamadı) · sunucu cevap verdi ama okunamadı (429 · 4xx; iOS P09 d1 Z3). */
export type SunucuHatasi = 'sinirli' | 'istekReddi';
export type OnizlemeHali = { veri: Onizleme | null; okunamadi: boolean; sunucu: SunucuHatasi | null };
export const BOS_ONIZLEME: OnizlemeHali = { veri: null, okunamadi: false, sunucu: null };
/**
 * iOS `onizlemeDongusu`: cevap → veri; kalıcı hata (modül · hesap · kayıt · sefer) hâli değiştirmez (döngü biter); 429 / 4xx
 * sunucunun satırı; öteki OFFLINE. Hatada önizleme düşer (iOS `onizleme = nil`).
 */
export const onizlemeHali = (onceki: OnizlemeHali, s: { veri?: Onizleme; hata?: TrainHatasi }): OnizlemeHali => {
  if (s.veri) return { veri: s.veri, okunamadi: false, sunucu: null };
  const h = s.hata;
  if (!h || h.tur === 'modulKapali' || h.tur === 'hesapGerekli' || h.tur === 'bulunamadi' || h.tur === 'seferKapali') return onceki;
  if (h.tur === 'sinirli' || h.tur === 'istekReddi') return { veri: null, okunamadi: false, sunucu: h.tur };
  return { veri: null, okunamadi: true, sunucu: null };
};

// ═══ SKP10Saf ═══════════════════════════════════════════════════════════════

/** «BTCUSDT» → «BTC» (iOS `SKTrainIkiliIstek.coin`): `USDT` eki Server'ındır; kod büyütülmez. */
export const coin = (s: string): string => (s.endsWith('USDT') && s.length > 4 ? s.slice(0, -4) : s);

/** Ders sabiti «BTC,ETH,SOL» → coin kodları (sıra korunur, boş düşer, `USDT` kesilir). */
export const liste = (dize: string | null | undefined): string[] =>
  (dize ?? '').split(',').map(x => coin(x.trim())).filter(x => x !== '');

/** «15,30,90,120» → [15, 30, 90, 120] (sıralı, tekrarsız, pozitif tamsayı). */
export const pencereler = (dize: string | null | undefined): number[] => {
  const s = new Set<number>();
  for (const p of (dize ?? '').split(',')) {
    const x = p.trim();
    if (/^[+-]?\d+$/.test(x) && Number(x) > 0) s.add(Number(x));
  }
  return [...s].sort((a, b) => a - b);
};

/** Kilit kapalı sebebi (ara hâl 1–3 · 6; ilk tutan döner); `null` = kilit açık. */
export type Sebep = { tur: 'ciftYok' } | { tur: 'yukleniyor' } | { tur: 'kapi'; neden: KilitNedeni } | { tur: 'surguyeDokunulmadi' };

/** Sıra (pilot kare 2): çift → aynı coin → okunamadı → bekleyen tahmin → önizleme bu çiftin mi → sunucu nedeni → sürgü. */
export const sebep = (o: {
  a: string | null; b: string | null; onizleme: Onizleme | null; okunamadi: boolean; bekleyenVar: boolean; dokunuldu: boolean;
}): Sebep | null => {
  const { a, b, onizleme: p } = o;
  if (a === null || b === null) return { tur: 'ciftYok' };
  if (a === b) return { tur: 'kapi', neden: 'AYNI_COIN' };
  if (o.okunamadi) return { tur: 'kapi', neden: 'OFFLINE' };
  if (o.bekleyenVar) return { tur: 'kapi', neden: 'BEKLEYEN_VAR' };
  if (!p || p.a !== a || p.b !== b) return { tur: 'yukleniyor' };
  if (p.neden !== null && p.neden !== 'bilinmeyen') return { tur: 'kapi', neden: p.neden };
  if (!p.kilitAcik) return { tur: 'yukleniyor' };
  return o.dokunuldu ? null : { tur: 'surguyeDokunulmadi' };
};

/** Sürgünün uç adımı = Server `adimSiniri = Math.round(1 / STEP)` (P10 KUYRUK K7); geçersiz STEP → 0 (sürgü kilitli). */
export const adimSiniri = (step: number): number => (step > 0 && Number.isFinite(step) ? Math.round(1 / step) : 0);

/** `POST /sefer/:id/tur` karar gövdesi (iOS `SKTrainIkiliIstek.kilitKarari`): yalnız kapı açıkken; pencere önizlemenin. */
export type KilitGovdesi = { a: string; b: string; pencereMs: number; tahminAdim: number };
export const kilitGovdesi = (o: { a: string | null; b: string | null; onizleme: Onizleme | null; adim: number | null; sebep: Sebep | null }): KilitGovdesi | null => {
  if (o.sebep !== null || o.a === null || o.b === null || !o.onizleme || o.adim === null) return null;
  return { a: coin(o.a), b: coin(o.b), pencereMs: o.onizleme.pencereMs, tahminAdim: o.adim };
};

/** Şerit sayacının tur boyu: ders sabiti `ROUND` (tamsayı ≥ 1), yoksa `null` (iOS `turBoyuSabiti`). */
export const turBoyu = (sabitler: Readonly<Record<string, { deger: unknown } | undefined>>): number | null => {
  const v = sabitler.ROUND?.deger;
  return typeof v === 'number' && Number.isInteger(v) && v >= 1 ? v : null;
};

/** Önizleme sorgusu (iOS `onizlemeSorgusu`: sıra a, b; coin kodu). */
export const onizlemeSorgusu = (a: string, b: string): { a: string; b: string } => ({ a: coin(a), b: coin(b) });

/** Pilot `drawChart` :529: 15 · 30 · 90 gün pencerelerinin başı = sunucunun bar zamanı `t[n − w]`; en uzun pencere çizilmez. */
export const dikeyler = (zaman: readonly number[], ws: readonly number[]): Array<{ gun: number; zamanMs: number }> => {
  const n = zaman.length;
  if (ws.length === 0) return [];
  const uzun = Math.max(...ws);
  return ws.filter(w => w < uzun && w < n).map(w => ({ gun: w, zamanMs: zaman[n - w] }));
};

/** Pilot :592 `ymd(end − NMAX×DAY) → ymd(end − DAY)`: sayılar sunucunun `pencereMs`i ve ders sabitleri. */
export const pencereAraligi = (pencereMs: number, nmax: number, ivms: number): { basMs: number; sonMs: number } => ({
  basMs: pencereMs - nmax * ivms,
  sonMs: pencereMs - ivms,
});

const iki = (n: number) => String(n).padStart(2, '0');
/** UTC «YYYY-MM-DD». */
export const tarih = (ms: number): string => {
  const d = new Date(ms);
  return `${String(d.getUTCFullYear()).padStart(4, '0')}-${iki(d.getUTCMonth() + 1)}-${iki(d.getUTCDate())}`;
};

/** Dilimde saat ve dakika (`timeZone` yoksa cihazın). */
const saatParcalari = (ms: number, timeZone?: string): { saat: number; dakika: number; gun: string } => {
  const f = new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', hour: '2-digit', minute: '2-digit', year: 'numeric', month: '2-digit', day: '2-digit' });
  const p: Record<string, string> = {};
  for (const x of f.formatToParts(new Date(ms))) p[x.type] = x.value;
  return { saat: Number(p.hour) % 24, dakika: Number(p.minute), gun: `${p.year}-${p.month}-${p.day}` };
};

/** Pilot `hhmm` (yerel saat): an sunucunun (`okunduMs` / `kilitMs`), dilim cihazın. */
export const saat = (ms: number, timeZone?: string): string => {
  const p = saatParcalari(ms, timeZone);
  return `${iki(p.saat)}:${iki(p.dakika)}`;
};

/** Ölçekte konum (0…1): −1 → 0, +1 → 1 (pilot `pos`, sınırlı). */
export const olcekKonumu = (v: number): number => (Math.max(-1, Math.min(1, v)) + 1) / 2;

/** Odak tahmin: en son kilitlenen (n en büyük). */
export const odak = (ts: readonly Tahmin[]): Tahmin | null => ts.reduce<Tahmin | null>((m, x) => (m === null || x.n > m.n ? x : m), null);

/** P10 KUYRUK K2: oynatıcı şeridinin ikili etiketi — odak tahminin çifti → sunucunun `sayac.sonCift`i → yok (uydurulmaz). */
export const seritCifti = (g: Gorunur | null): { a: string; b: string } | null => {
  if (!g) return null;
  const o = odak(g.tahminler);
  if (o) return { a: o.a, b: o.b };
  return g.sayac.sonCift ? { a: g.sayac.sonCift.a, b: g.sayac.sonCift.b } : null;
};

/**
 * TF 2015 T1: şeridin ikili sayacı = sayaç kartıyla TEK kaynak (sunucunun `sayac.olculen / boyu`). Tur yoksa 0 / ders
 * `ROUND`; tur var ama görünür durum çözülemiyorsa `null` (şerit «—»).
 */
export const seritSayaci = (g: Gorunur | null, turVar: boolean, boyu: number | null): { n: number; boyu: number } | null => {
  if (g) return { n: g.sayac.olculen, boyu: g.sayac.boyu };
  if (turVar || boyu === null || boyu < 1) return null;
  return { n: 0, boyu };
};

/** TF 2015 T3: çift seçicinin TEK fiyat satırı «BTC $76,099.67 · PAXG $4,057.59»; okunamayan coin «—»; çift yoksa `null`. */
export const fiyatSatiri = (a: string | null, b: string | null, fiyatlar: Readonly<Record<string, number>>, bicim: (x: number) => string): string | null => {
  if (a === null || b === null) return null;
  const f = (c: string) => (Object.prototype.hasOwnProperty.call(fiyatlar, c) ? bicim(fiyatlar[c]) : '—');
  return `${a} ${f(a)} · ${b} ${f(b)}`;
};

/** P10 KUYRUK K14: canlı rozetin izlediği coin = şerit çiftinin İLK bacağı; çift yoksa `null` (oynatıcı düşüşü). */
export const rozetCoini = (g: Gorunur | null): string | null => seritCifti(g)?.a ?? null;

/** Gecikmeli olay: önceki izde `bekliyor` olup şimdi ölçülen / VOID olanlar (açılışta iz yok → olay yok). */
export const yeniSonuclar = (eski: Readonly<Record<string, Durum>> | null, yeni: readonly Tahmin[]): Tahmin[] =>
  eski === null ? [] : yeni.filter(x => eski[x.id] === 'bekliyor' && x.st !== 'bekliyor');

/** İz: kimlik → durum (yinelenen kimlikte son satır kazanır, Q6). */
export const iz = (ts: readonly Tahmin[]): Record<string, Durum> => {
  const o: Record<string, Durum> = {};
  for (const x of ts) o[x.id] = x.st;
  return o;
};

export type Ses = 'kazanc' | 'kayip' | 'soluk';
/** Doğru `win` · ıska `loss` · VOID `dismiss` (KARAR 143 emsali). */
export const ses = (x: Tahmin): Ses => (x.st === 'void' ? 'soluk' : x.isabet === true ? 'kazanc' : 'kayip');

/** Olayların en yenisi (n en büyük). */
export const sonOlay = (ts: readonly Tahmin[]): Tahmin | null => odak(ts);

/** Ölçüm alanının pencere sütunu (Server alan adları `r15…r120`); başka pencere `null`. */
export const pencereR = (o: Olcum, w: number): number | null =>
  w === 15 ? o.r15 : w === 30 ? o.r30 : w === 90 ? o.r90 : w === 120 ? o.r120 : null;

/** Pilot :595: TERS sol çeyrek · GEVŞEK orta yarı · BİRLİKTE sağ çeyrek → [baş, genişlik] (0…1). */
export const bolgeAraligi = (b: Bolge): [number, number] => (b === 'TERS' ? [0, 0.25] : b === 'GEVSEK' ? [0.25, 0.5] : [0.75, 0.25]);

/** Gelmeyen seri: birinci · ikinci · ikisi (sunucunun `eksikSeri`; yoksa çift). */
export const eksikMetni = (x: Pick<Tahmin, 'a' | 'b' | 'eksikSeri'>): string =>
  x.eksikSeri === 'a' ? x.a : x.eksikSeri === 'b' ? x.b : cift(x.a, x.b);

// ═══ SKP10Sunum ═══════════════════════════════════════════════════════════════

export const BOS = '—';
/** Oyun yüzeyinin korelasyonu «+0.62» · «-0.41» (iOS `SKP10Sunum.r`: `v > 0` ise «+», iki hane, yerel). */
export const r = (v: number | null | undefined): string => {
  if (v === null || v === undefined || !Number.isFinite(v)) return BOS;
  return (v > 0 ? '+' : '') + sayiMetni(v, dil(), { min: 2, max: 2 });
};
/** «BTC/PAXG» (oyun yüzeyi, şerit). */
export const cift = (a: string, b: string): string => `${a}/${b}`;
export const bolgeMetni = (b: Bolge | null): string => (b === null ? BOS : t(`sk.train.p10.bolge.${b}`));
/** BİRLİKTE veri · TERS zarar · GEVŞEK / yok soluk (yeni renk rolü yok). */
export const bolgeRolu = (b: Bolge | null): SkRol => (b === 'BIRLIKTE' ? 'veri' : b === 'TERS' ? 'zarar' : 'soluk');
export const tamMetni = (n: number): string => sayiMetni(n, dil(), { min: 0, max: 0 });

/** Sebebin satırı (iOS `SKP10Sunum.sebep`); bilinmeyen sunucu nedeni `null` (satır yok, uydurma söz yok). */
export const sebepMetni = (s: Sebep): string | null => {
  switch (s.tur) {
    case 'ciftYok': return t('sk.train.p10.ciftSec');
    case 'yukleniyor': return t('sk.train.p10.yukleniyor');
    case 'surguyeDokunulmadi': return t('sk.train.p10.surguyuKaydir');
    case 'kapi':
      if (s.neden === 'OFFLINE') return t('sk.train.p10.offline');
      return s.neden === 'bilinmeyen' ? null : t(`sk.train.p10.kilit.${s.neden}`);
  }
};
/** Sürgü dokunulmadıysa soluk, öteki sebepler amber (iOS). */
export const sebepRolu = (s: Sebep): SkRol => (s.tur === 'surguyeDokunulmadi' ? 'soluk' : 'amber');

/** Tahmin satırı alt metni: bekliyor «… deneme n / 10» · VOID «seri yok …» · ölçüldü «AVG +0.62 · TOGETHER». */
export const tahminAltMetni = (x: Tahmin, denemeTavani: number | null): string => {
  if (x.st === 'bekliyor') return tf('sk.train.p10.bekliyor', cift(x.a, x.b), tamMetni(x.deneme), denemeTavani === null ? BOS : tamMetni(denemeTavani));
  if (x.st === 'void') return tf('sk.train.p10.voidSeri', eksikMetni(x));
  return `${t('sk.train.p10.ort')} ${r(x.olcum?.ort)} · ${bolgeMetni(x.bolge)}`;
};

/** Olay cümlesi yoksa tost çıkmaz; ses yine çalar (iOS `olaylariSoyle`). */
export const tostKimligi = (x: Tahmin): string => `${x.id}·${x.st}`;

// ═══ SKP10KarneSunum ═══════════════════════════════════════════════════════════

export type KarneRolu = 'metin' | 'soluk' | 'veri' | 'kazanc' | 'zarar' | 'vurgu';
export type Hucre = { metin: string; rol: KarneRolu };
export type TabloSatiri = { cift: string; degerler: Hucre[] };
export type DefterSatiri = { saat: string; cift: string; deger: Hucre; sonuc: Hucre; void: boolean };
export type Kare4 = {
  tablo: TabloSatiri[]; tabloBos: string | null; turRozeti: string; defter: DefterSatiri[]; defterBos: string | null;
  voidNotu: string | null; isabetOrani: Hucre; ortFark: Hucre; void: Hucre;
};
export type Kare5 = {
  bitti: boolean; puanlanan: Hucre; isabet: Hucre; tembel: Hucre; ortFark: Hucre; kisaUzaklik: Hucre;
  kazandi: Hucre | null; rozet: Hucre | null; satir: string | null;
};

/** Tablonun ve defterin en çok satırı (pilot `slice(-6)` · `slice(0,6)`). */
export const EN_COK_SATIR = 6;
/** Tablonun ölçüm sütunları (Server `IkiliTabloSatiri` alanları). */
export const SUTUNLAR = ['r15', 'r30', 'r90', 'r120', 'ort'] as const;
export const BOS_HUCRE: Hucre = { metin: BOS, rol: 'soluk' };

/** Pilot `rS`: işaretli 2 hane, sıfıra yuvarlanan işaretsiz (EN `+0.94` · TR `+0,94`). */
export const karneR = (x: number | null): string => (x === null ? BOS : sayiMetni(x, dil(), { min: 2, max: 2 }, true));
/** Pilot `dec`: 2 hane. */
export const ondalik = (x: number | null): string => (x === null ? BOS : sayiMetni(x, dil(), { min: 2, max: 2 }));
/** Pilot `pairL`: «BTC · PAXG». */
export const karneCifti = (a: string, b: string): string => `${a} · ${b}`;
const hucre = (x: number | null, rol: KarneRolu, bicim: (n: number) => string): Hucre => (x === null ? BOS_HUCRE : { metin: bicim(x), rol });

/**
 * Sunucu anı → dilimde: bugünse «HH:mm»; değilse gün + ay + saat (P10 KUYRUK K24): EN `Nov 5 17:07` · TR `5 Kas 17:07`.
 * Yalnız gösterim; `simdiMs` uygulama saati, `timeZone` yoksa cihazın.
 */
export const saatMetni = (ms: number, simdiMs: number, timeZone?: string): string => {
  const an = saatParcalari(ms, timeZone);
  const hhmm = `${iki(an.saat)}:${iki(an.dakika)}`;
  if (an.gun === saatParcalari(simdiMs, timeZone).gun) return hhmm;
  const g = new Intl.DateTimeFormat(dil() === 'tr' ? 'tr-TR' : 'en-US', { timeZone, month: 'short', day: 'numeric' }).format(new Date(ms));
  return `${g} ${hhmm}`;
};

/** Pilot `isabet` rozeti: HIT kazanç · MISS zarar · ölçülmemiş «—» soluk. */
export const isaret = (v: unknown): Hucre =>
  v === true ? { metin: t('sk.train.p10.isabet'), rol: 'kazanc' } : v === false ? { metin: t('sk.train.p10.iska'), rol: 'zarar' } : BOS_HUCRE;

/** Katalogda olan söz; yoksa `null` (anahtar adı basılmaz). */
const katalogdan = (anahtar: string): string | null => {
  const m = t(anahtar);
  return m === '' || m === anahtar ? null : m;
};

/** Kare 4 (iOS `kare4`): tablo (en yeni 6, en yenisi üstte) · defter (kilit anına göre en yeni 6) · oran · fark · VOID. */
export const kare4 = (k: unknown, simdiMs: number, timeZone?: string): Kare4 => {
  const kk = nesne(k) ?? {};
  const tt = nesne(kk.tur) ?? {};
  const d = nesne(kk.ders) ?? {};
  const satirlar: TabloSatiri[] = [];
  for (const v of Array.isArray(d.tablo) ? d.tablo : []) {
    const z = nesne(v) ?? {};
    const a = metin(z.a);
    const b = metin(z.b);
    if (a === null || b === null) continue;
    satirlar.push({ cift: karneCifti(a, b), degerler: SUTUNLAR.map(s => hucre(sayi(z[s]), s === 'ort' ? 'veri' : 'metin', x => karneR(x))) });
  }
  const tablo = satirlar.slice(-EN_COK_SATIR).reverse();
  const tahminler: Array<{ kilit: number; n: number; z: Nesne }> = [];
  for (const v of Array.isArray(tt.tahminler) ? tt.tahminler : []) {
    const z = nesne(v) ?? {};
    const kilit = sayi(z.kilitMs);
    const n = sayi(z.n);
    if (kilit === null || n === null) continue;
    tahminler.push({ kilit, n, z });
  }
  tahminler.sort((x, y) => (x.kilit !== y.kilit ? y.kilit - x.kilit : y.n - x.n));
  const defter: DefterSatiri[] = [];
  for (const x of tahminler.slice(0, EN_COK_SATIR)) {
    const a = metin(x.z.a);
    const b = metin(x.z.b);
    const st = metin(x.z.st);
    if (a === null || b === null || st === null) continue;
    const s = saatMetni(x.kilit, simdiMs, timeZone);
    if (st === 'void') {
      defter.push({ saat: s, cift: karneCifti(a, b), deger: BOS_HUCRE, sonuc: { metin: t('sk.train.p10.void'), rol: 'soluk' }, void: true });
      continue;
    }
    const olcum = nesne(x.z.olcum) ?? {};
    defter.push({
      saat: s, cift: karneCifti(a, b), deger: { metin: `${karneR(sayi(x.z.tahmin))} → ${karneR(sayi(olcum.ort))}`, rol: 'metin' },
      sonuc: isaret(x.z.isabet), void: false,
    });
  }
  const olculen = sayi(tt.olculen);
  const boyu = sayi(tt.boyu);
  const oran = sayi(d.isabetOrani);
  const isabetSayisi = sayi(d.isabet);
  const tahminSayisi = sayi(d.tahminSayisi);
  const v = sayi(d.void);
  return {
    tablo,
    tabloBos: tablo.length === 0 ? t('sk.train.p10.tablo.bos') : null,
    turRozeti: olculen !== null && boyu !== null ? `${tamMetni(olculen)}/${tamMetni(boyu)}` : BOS,
    defter,
    defterBos: defter.length === 0 ? t('sk.train.p10.defter.bos') : null,
    voidNotu: defter.some(x => x.void) ? t('sk.train.p10.voidAciklama') : null,
    // Pilot `pc0`: oran (0…1) yüzde birimine (biçim); K10: önünde sunucunun `isabet/tahminSayisi`sı (biri yoksa yalnız yüzde).
    isabetOrani: hucre(oran, 'metin', o => {
      const yuzde = yuzdeTam(o * 100);
      return isabetSayisi === null || tahminSayisi === null ? yuzde : `${tamMetni(isabetSayisi)}/${tamMetni(tahminSayisi)} · ${yuzde}`;
    }),
    ortFark: hucre(sayi(d.ortFark), 'metin', ondalik),
    void: { metin: v === null ? BOS : tamMetni(v), rol: 'soluk' },
  };
};

/** iOS `SKSayi.yuzdeIsaretsiz(hane: 0)`: EN `80%` · TR `%80`. */
export const yuzdeTam = (yuzde: number): string => {
  const g = sayiMetni(Math.abs(yuzde), dil(), { min: 0, max: 0 });
  return dil() === 'tr' ? `%${g}` : `${g}%`;
};

/** Kare 5 (iOS `kare5`): sayılar yalnız tur bitince (`olculen ≥ boyu`); bitmeden «—» + boş hâl satırı; süresi dolan tur rozet + sebep. */
export const kare5 = (k: unknown): Kare5 => {
  const kk = nesne(k) ?? {};
  const tt = nesne(kk.tur) ?? {};
  const olculen = sayi(tt.olculen);
  const boyu = sayi(tt.boyu);
  const bitti = olculen !== null && boyu !== null && boyu > 0 ? olculen >= boyu : false;
  const sure = tt.rozet === 'SURESI_DOLDU';
  const say = (ad: string, rol: KarneRolu): Hucre => {
    const x = sayi(tt[ad]);
    return !bitti || x === null ? BOS_HUCRE : { metin: tamMetni(x), rol };
  };
  const isabet = sayi(tt.isabet);
  const kazandi: Hucre | null = !bitti ? null
    : tt.kazandi === true ? { metin: t('sk.train.p10.karne.evet'), rol: 'kazanc' }
      : tt.kazandi === false ? { metin: t('sk.train.p10.karne.hayir'), rol: 'zarar' } : null;
  let satir: string | null;
  if (sure) satir = sureSatiri(tt.sureSatiri);
  else if (bitti) satir = null;
  else satir = cogulTf('sk.train.p10.karne.bos', Math.trunc(boyu ?? 0), boyu === null ? BOS : tamMetni(boyu));
  return {
    bitti,
    puanlanan: say('olculen', 'metin'),
    // Renk = doğruluk (P09 AÇIK-2): isabet yoksa kazanç rengi yok.
    isabet: say('isabet', (isabet ?? 0) > 0 ? 'kazanc' : 'metin'),
    tembel: say('tembel', 'vurgu'),
    ortFark: bitti ? hucre(sayi(tt.ortFark), 'metin', ondalik) : BOS_HUCRE,
    kisaUzaklik: bitti ? hucre(sayi(tt.kisaUzaklik), 'metin', ondalik) : BOS_HUCRE,
    kazandi,
    rozet: sure ? { metin: katalogdan('sk.train.durum.suresiDoldu') ?? BOS, rol: 'soluk' } : null,
    satir,
  };
};

/** Z1 (DENETIM-INIS-IP10b): sefer sürerken «Your guesses» oyun yüzeyinin; karnenin defteri YALNIZ biten seferde. */
export const defterGorunur = (seferAcik: boolean): boolean => !seferAcik;

/** Sefer sürerken karne yalnız seferde en az bir tahmin varken (sunucunun `tur.tahminler`i; bekleyen de sayılır). */
export const tahminVar = (k: unknown): boolean => {
  const a = nesne(nesne(k)?.tur)?.tahminler;
  return Array.isArray(a) && a.length > 0;
};

/** Süresi dolan turun sebep satırı (`train:p10.sure.kapandi`, `p1` ölçülen · `p2` gün; sayılar sunucunun). Eksikse `null`. */
export const sureSatiri = (c: unknown): string | null => {
  const s = nesne(c);
  if (!s || s.anahtar !== 'train:p10.sure.kapandi') return null;
  const sablon = katalogdan('sk.train.p10.sure.kapandi');
  if (sablon === null) return null;
  const d = nesne(s.degerler) ?? {};
  const deger = (ad: string): string | null => {
    const v = nesne(d[ad]) ?? {};
    const x = sayi(v.deger);
    if (x === null) return null;
    const h = Math.trunc(sayi(v.ondalik) ?? 0);
    return sayiMetni(x, dil(), { min: h, max: h });
  };
  const p1 = deger('p1');
  const p2 = deger('p2');
  return p1 === null || p2 === null ? null : tf('sk.train.p10.sure.kapandi', p1, p2);
};

