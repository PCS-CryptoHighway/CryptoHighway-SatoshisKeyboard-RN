/**
 * TRAIN · kalıp `zamana-yayma` P14 kipi «Valuation pace» saf katmanı (R-14, React'sız) — iOS eşleri: `SKP14Parcalari`
 * (`SKP14Kurulumu` · `SKP14Sunum` · `SKP14Tablo` · `SKP14Not` · `SKP14Defter`), `SKKalipZamanaYaymaP14` (`SKP14Plan` · kilit
 * sırası · özet · `kararSatiri`), `SKP14Kosu` (`SKP14KosuSaf` · `SKP14KosuSunum`), `SKP14Karnesi` (kare 4). Pilot
 * `P14-Y032-degerleme-hizi.html`. Web ikizi `patterns/zamana-yayma/P14Parts.tsx` (W-14).
 *
 * HESAP YOK (T1 · KARAR 61 · `nobet.sh`): gösterge puanı, bölgesi, pay, adım tutarı, plan değerleri, fark, karne — hepsi
 * sunucunun (önizleme S-P14-2a, `gorunurDurum` S-P14-1, karne S-P14-2b). Burada okuma, birim (P1X → $ `bicim.para`), biçim,
 * rol. Alan yoksa «—». Renk yargısız (plan S7): UCUZ `veri`, ORTA/PAHALI `soluk`.
 */
import { seciliParaDili } from '../../../../para/sanalDolar';
import { oranMetni, sayiMetni, yuzdeSabit } from '../../../../sayi/sayi';
import type { SkRol } from '../../../../ekran/tema';
import { cogulTf, t, tf } from '../../dil';
import { aralik as kisaAralik, para, pnl, pnlRolu } from '../../bicim';
import { kisaAd, oranYuzdesi, yonRolu } from '../../defter/sunum';
import type { TrainHatasi } from '../../servis';
import type { HamNesne } from '../../tipler';
import { karneOku } from '../../tipler/zamana-yayma';
import type { P14AdimSatiri, P14Gosterge, P14GorunurDurum, P14Karnesi, P14OnizlemeDto } from '../../sozlesme/sunucu';
import { p14Mu } from './kip';
import {
  BOS, PLAN_ROLU, adetHanesi, adetMetni, anMetni, aralikUzun, eksi, fiyatHane, piyasaFiyati, ucretEtiketi, usd, usdPnl,
  type Hucre, type HucreRolu, type TabloSatiri,
} from './sunum';

const dil = seciliParaDili;
const tam = (n: number): string => sayiMetni(n, dil(), { min: 0, max: 0 });

// ── Kip ve kurulum (iOS `SKP14Kurulumu`) ────────────────────────────────────

type Sabitler = Readonly<Record<string, { deger: unknown } | undefined>>;

export type P14Kurulumu = {
  semboller: string[];
  tutarlar: number[];
  adimlar: number[];
  araliklar: string[];
  baslangiclar: string[];
  varsayilanSembol: string;
  varsayilanTutar: number;
  varsayilanAdim: number;
  varsayilanAralik: string;
  /** Şeridin UCUZ bölgesinin üst sınırı (0–100); pay eğrisi istemcide KULLANILMAZ. */
  alimBolgesi: number;
};

/** iOS `SKP14Kurulumu.init?`: kip P14 değilse ya da bir segment okunamazsa `null` (dürüst iskelet). */
export const p14Kurulumu = (s: Sabitler): P14Kurulumu | null => {
  if (!p14Mu(Object.keys(s))) return null;
  const metin = (a: string): string | null => {
    const v = s[a]?.deger;
    return typeof v === 'string' ? v : null;
  };
  const liste = (a: string): string[] | null => {
    const m = metin(a);
    if (m === null) return null;
    const l = m.split(',').map(x => x.trim());
    return l.length === 0 ? null : l;
  };
  const tamSayi = (a: string): number | null => {
    const v = s[a]?.deger;
    return typeof v === 'number' && Number.isInteger(v) ? v : null;
  };
  const [sem, tut, adm, ara, bas] = [liste('SEMBOLLER'), liste('TUTARLAR'), liste('ADIMLAR'), liste('ARALIKLAR'), liste('BASLANGICLAR')];
  const [vs, vt, vn, va] = [metin('CFG_SYM'), tamSayi('CFG_AMOUNT'), tamSayi('CFG_N'), metin('CFG_IV')];
  const z = s.ALIM_BOLGESI?.deger;
  if (!sem || !tut || !adm || !ara || !bas || vs === null || vt === null || vn === null || va === null) return null;
  if (typeof z !== 'number' || !Number.isFinite(z) || z < 0 || z > 100) return null;
  // Swift `Int(String)`: isteğe bağlı işaret + rakam; tanınmayan öğe varsa kurulum yok.
  const tamlar = (l: string[]) => l.filter(x => /^[+-]?\d+$/.test(x)).map(Number);
  const [ti, ni] = [tamlar(tut), tamlar(adm)];
  if (ti.length !== tut.length || ni.length !== adm.length) return null;
  return {
    semboller: sem, tutarlar: ti, adimlar: ni, araliklar: ara, baslangiclar: bas,
    varsayilanSembol: vs, varsayilanTutar: vt, varsayilanAdim: vn, varsayilanAralik: va, alimBolgesi: z,
  };
};

// ── İki plan (iOS `SKP14Plan`) ──────────────────────────────────────────────

export type P14PlanAnahtari = 'flat' | 'paced';
export const P14_PLANLAR: readonly P14PlanAnahtari[] = ['flat', 'paced'];
export const p14PlanAdi = (p: string | null | undefined): string | null =>
  p === 'flat' ? t('sk.train.p14.plan.duz') : p === 'paced' ? t('sk.train.p14.plan.hizli') : null;
/** §4 S3, P06 ile aynı iki rol: DÜZ karşılaştırma planı (menekşe, P06 «HEPSİ ŞİMDİ»), HIZLI dersin planı (veri). */
export const P14_PLAN_ROLU: Readonly<Record<P14PlanAnahtari, SkRol>> = { flat: PLAN_ROLU.now, paced: PLAN_ROLU.spread };
/** Tablo hücre rolü (`HUCRE_ROLU`): `simdi` = karşılaştırma planı, `parcali` = dersin planı. */
export const P14_HUCRE_ROLU: Readonly<Record<P14PlanAnahtari, HucreRolu>> = { flat: 'simdi', paced: 'parcali' };
/** Kare 3/4 tablosunun sütun başlıkları (sütun 1 DÜZ, sütun 2 HIZLI). */
export const p14Basliklari = (): Array<{ ad: string; rol: HucreRolu }> =>
  P14_PLANLAR.map(p => ({ ad: p14PlanAdi(p) ?? BOS, rol: P14_HUCRE_ROLU[p] }));
/** Başlangıç ham değeri (`BASLANGICLAR`) → rol sözü (Onay 132); tanınmazsa «—». */
export const baslangicAdi = (ham: string): string =>
  ham === 'gentle' ? t('sk.train.p14.baslangic.yumusak') : ham === 'catch' ? t('sk.train.p14.baslangic.yetis') : BOS;

// ── Gösterge şeridi (iOS `SKP14Sunum` + `SKP14GostergeSeridi`) ───────────────

export type Bolge = 'ucuz' | 'orta' | 'pahali';
/** Sunucunun ham bölgesi (pilot `band`: cheap · mid · exp); tanınmazsa `null` («—»). */
export const bolgeOku = (ham: string | null | undefined): Bolge | null =>
  ham === 'cheap' ? 'ucuz' : ham === 'mid' ? 'orta' : ham === 'exp' ? 'pahali' : null;
export const bolgeAdi = (b: Bolge | null): string => (b === null ? BOS : t(`sk.train.p14.bolge.${b}`));
/** Yargısız (plan S7): UCUZ `veri`, öteki ikisi ve bilinmeyen `soluk` — pahalı «kötü» değil. */
export const bolgeRolu = (b: Bolge | null): SkRol => (b === 'ucuz' ? 'veri' : 'soluk');
/** İbrenin yeri: sunucunun puanı şeridin içine kırpılır (0–100; genişlik yüzdesi, birim çevirisi yok). */
export const ibreYuzdesi = (puan: number): number => Math.min(Math.max(puan, 0), 100);
/** Şerit sağ satırı (pilot :528): pay SUNUCUDAN; > 0 → «paced buys n% of cash» (1 hane), 0 → «paced buys nothing». */
export const payMetni = (g: P14Gosterge | null, baslangic: string | null): string => {
  if (!g) return BOS;
  const pay = baslangic === 'gentle' ? g.pay.gentle : baslangic === 'catch' ? g.pay.catch : null;
  if (pay === null) return BOS;
  return pay > 0 ? tf('sk.train.p14.serit.pay', yuzdeSabit(pay, dil(), 1)) : t('sk.train.p14.serit.payYok');
};
/** Şerit sol satırı: `gauge 6% · 1,000 days` ya da `gauge: —`. */
export const gostergeDegeri = (g: P14Gosterge | null): string =>
  g ? tf('sk.train.p14.gosterge.deger', yuzdeSabit(g.puan, dil(), 0), tam(g.gun)) : t('sk.train.p14.gosterge.bos');

// ── Kare 2 · kurulum (iOS `SKP14KurulumYuzeyi`) ─────────────────────────────

export type P14Plan = { sembol: string; tutar: number; adim: number; aralik: string; baslangic: string };
export const ayniP14Plan = (a: P14Plan, b: P14Plan): boolean =>
  a.sembol === b.sembol && a.tutar === b.tutar && a.adim === b.adim && a.aralik === b.aralik && a.baslangic === b.baslangic;
/** Önizleme ŞİMDİKİ seçimle eşleşiyorsa o; başka seçimin cevabı bayattır → `null` («—»). */
export const eslesenOnizleme = (o: P14OnizlemeDto | null, plan: P14Plan): P14OnizlemeDto | null =>
  o && ayniP14Plan(o.plan, plan) ? o : null;
/** Kurulum rozeti: `14 × 1 DAY` (iOS `aralikUzun`). */
export const kurulumRozeti = (p: P14Plan): string => `${p.adim} × ${aralikUzun(p.aralik)}`;
/** Coin alt satırı: son önizlemenin canlı fiyatı; yoksa «—». */
export const coinFiyati = (canli: P14OnizlemeDto['canli'] | null, sembol: string): string => {
  const c = canli?.[sembol];
  return c ? piyasaFiyati(c.fiyat) : BOS;
};

export type OzetSatiri = { etiket: string; deger: string };
/** Pilot :540-545 `kur-ozet`: DÜZ (adım × adım tutarı) · HIZLI (tanım) · ÜCRET (oran + düz toplam) · TAKVİM · BİTİŞ. */
export const ozetSatirlari = (o: P14OnizlemeDto | null): OzetSatiri[] => [
  { etiket: t('sk.train.p14.plan.duz'), deger: o ? [String(o.plan.adim), usd(o.duzUsd)].join(' × ') : BOS },
  { etiket: t('sk.train.p14.plan.hizli'), deger: t('sk.train.p14.ozet.hizli') },
  {
    etiket: tf('sk.train.p14.ozet.ucret', o ? oranMetni(oranYuzdesi(o.ucretOrani), dil(), 2) : BOS),
    deger: o ? tf('sk.train.p14.ozet.ucretDeger', eksi(o.ucret.duz)) : BOS,
  },
  { etiket: t('sk.train.yayma.takvim'), deger: o ? tf('sk.train.yayma.ozet.takvim', aralikUzun(o.plan.aralik)) : BOS },
  { etiket: t('sk.train.yayma.biter'), deger: o ? `≈ ${anMetni(o.bitisMs)}` : BOS },
];

/**
 * Kilit sırası pilotla aynı (`P14-Y032` :548-551 · denetim I-P14a E1): süren sefer → OFFLINE (besleme yok · önizleme hata
 * verdi · eşleşen önizlemede bu coinin canlı fiyatı yok) → önizleme henüz yok («—», gösterge sözü YOK) → gösterge yok →
 * seçim. `null` = açık.
 */
export const kilitSebebi = (k: {
  suruyor: boolean; beslemeCanli: boolean; onizlemeHatali: boolean; o: P14OnizlemeDto | null; sembol: string; secim: P14PlanAnahtari | null;
}): string | null => {
  if (k.suruyor) return t('sk.train.p14.kur.aktif');
  if (!k.beslemeCanli || k.onizlemeHatali || (k.o !== null && k.o.canli[k.sembol] == null)) return t('sk.train.p14.kur.cevrimdisi');
  if (k.o === null) return BOS;
  if (k.o.gosterge === null) return t('sk.train.p14.gostergeYok');
  if (k.secim === null) return t('sk.train.yayma.secimYok');
  return null;
};
/** START reddinin satırı: canlı fiyat / gösterge yok → «… Nothing was bought.»; öteki ret sunucunun sözü (çağıran verir). */
export const kararSatiri = (h: TrainHatasi, sunucuSozu: (h: TrainHatasi) => string): string =>
  h.tur === 'fiyatYok' ? t('sk.train.p14.kur.alimYokCanli')
    : h.tur === 'gostergeYok' ? t('sk.train.p14.kur.alimYokGosterge')
    : sunucuSozu(h);

// ── Kare 3 · koşan sefer (iOS `SKP14KosuSaf` + `SKP14KosuSunum`) ─────────────

export type Sayac =
  | { evre: 'siradaki'; kalanMs: number }
  | { evre: 'bitis'; kalanMs: number }
  | { evre: 'adimAni' }
  | { evre: 'bitisAni' }
  | { evre: 'tamam' };
/** Sayacın evresi (pilot :585-588); anlar sunucunun. */
export const sayacEvresi = (g: Pick<P14GorunurDurum, 'siradakiAdimMs' | 'planBitisMs' | 'turBitisMs'>, simdiMs: number): Sayac => {
  if (g.turBitisMs !== null) return { evre: 'tamam' };
  if (g.siradakiAdimMs !== null) {
    const kalan = g.siradakiAdimMs - simdiMs;
    return kalan > 0 ? { evre: 'siradaki', kalanMs: kalan } : { evre: 'adimAni' };
  }
  const kalan = g.planBitisMs - simdiMs;
  return kalan > 0 ? { evre: 'bitis', kalanMs: kalan } : { evre: 'bitisAni' };
};
/** Sayaç başlığı + değeri; adım/bitiş anında değer canlıya göre (pilot :586). */
export const sayacMetni = (s: Sayac, canliVar: boolean, sure: (ms: number) => string): { etiket: string; deger: string; kalanMs: number } => {
  const bekle = canliVar ? t('sk.train.ikiplan.fiyatBekleniyor') : t('sk.train.p14.kosu.cevrimdisiBekliyor');
  switch (s.evre) {
    case 'siradaki': return { etiket: t('sk.train.p14.kosu.siradaki'), deger: sure(s.kalanMs), kalanMs: s.kalanMs };
    case 'bitis': return { etiket: t('sk.train.ikiplan.bitiseKalan'), deger: sure(s.kalanMs), kalanMs: s.kalanMs };
    case 'adimAni': return { etiket: t('sk.train.p14.kosu.adimAni'), deger: bekle, kalanMs: 0 };
    case 'bitisAni': return { etiket: t('sk.train.p14.kosu.bitisAni'), deger: bekle, kalanMs: 0 };
    case 'tamam': return { etiket: t('sk.train.p14.kosu.seferTamam'), deger: t('sk.train.p14.kosu.karneOk'), kalanMs: 0 };
  }
};
/** OFFLINE adım satırı (pilot :590-596; X35): an SUNUCUNUN (`cevrimdisiSatirMs`); istemci yalnız karşılaştırır. */
export const cevrimdisiSatiri = (cevrimdisiSatirMs: number | null, simdiMs: number, canliVar: boolean): boolean =>
  cevrimdisiSatirMs !== null && !canliVar && simdiMs >= cevrimdisiSatirMs;

/** Defter notu — sunucunun ham değeri; tanınmazsa `null` (satır notsuz, uydurma söz yok). */
export type P14Not = 'nobuy' | 'dry' | 'void' | 'nogauge';
export const notOku = (ham: string | null | undefined): P14Not | null =>
  ham === 'nobuy' || ham === 'dry' || ham === 'void' || ham === 'nogauge' ? ham : null;
export const notEtiketi = (n: P14Not): string =>
  n === 'void' ? t('sk.train.p14.defter.void') : t(`sk.train.p14.defter.not.${n}`);

/** Sunucunun anı (ms) → cihaz saatiyle `HH:mm` (pilot `hhmm`). */
export const saat = (ms: number): string =>
  new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(ms));

/** Defter satırı (pilot `adimSatir`): VOID → «VOID · no record»; değilse [Step n ·] saat · fiyat · gösterge [· not | · pay] [· record]. */
export const satirMetni = (s: P14AdimSatiri, uzun: boolean): string => {
  const not = notOku(s.not);
  if (not === 'void') return notEtiketi('void');
  const parca: string[] = [];
  if (uzun) parca.push(tf('sk.train.p14.defter.adim', tam(s.k + 1)));
  parca.push(saat(s.zamanMs ?? s.planMs));
  parca.push(s.fiyat === null ? BOS : piyasaFiyati(s.fiyat));
  parca.push(s.puan === null ? t('sk.train.p14.defter.gostergeYok') : tf('sk.train.p14.defter.gosterge', yuzdeSabit(s.puan, dil(), 0)));
  if (not !== null) parca.push(notEtiketi(not));
  // Sunucunun `pay`ı ZATEN yüzde (0–100) — çarpan yok (iOS I-P14b-0 düzeltmesi); hane 0…1.
  else if (s.pay > 0) parca.push(oranMetni(s.pay, dil(), 1));
  if (s.kayit) parca.push(t('sk.train.p14.defter.kayit'));
  return parca.join(' · ');
};
/** Adımda planın harcadığı (P1X, ücret hariç); 0 → «—». */
export const harcama = (p1x: number): string => (p1x > 0 ? para(p1x) : BOS);
/** FILL LOG sayacı: sunucunun `defterSayaci` (çoğul adım sayısından). */
export const defterSayaci = (g: Pick<P14GorunurDurum, 'defterSayaci'>): string =>
  cogulTf('sk.train.p14.defter.sayac', g.defterSayaci.adim, tam(g.defterSayaci.adim), tam(g.defterSayaci.void));
/** Başlık: `SOL · $5,000.00 · 60 × 1D`. */
export const kosuBasligi = (g: Pick<P14GorunurDurum, 'plan'>): string =>
  [kisaAd(g.plan.sembol), usd(g.plan.tutar), [String(g.plan.adim), kisaAralik(g.plan.aralik, dil())].join(' × ')].join(' · ');
export const adimRozeti = (g: Pick<P14GorunurDurum, 'adim' | 'toplamAdim'>): string =>
  tf('sk.train.p14.kosu.adimNN', String(g.adim), String(g.toplamAdim));
/** Alt satır: `Ends Sat, Sep 26, 12:00 · CATCH-UP`. */
export const bitisSatiri = (g: Pick<P14GorunurDurum, 'planBitisMs' | 'plan'>): string =>
  [tf('sk.train.ikiplan.biter', anMetni(g.planBitisMs)), baslangicAdi(g.plan.baslangic)].join(' · ');
/** LIVE fiyatı: sunucunun `canli`sı; canlı yoksa «—». */
export const canliFiyatMetni = (g: Pick<P14GorunurDurum, 'canli'>, canliVar: boolean): string =>
  canliVar && g.canli ? piyasaFiyati(g.canli.fiyat) : BOS;

const eksiP1x = (p1x: number): string => (pnlRolu(p1x) === 'soluk' ? para(p1x) : `-${para(p1x)}`);
const yonluUsd = (x: number | null): Hucre => (x === null ? { metin: BOS, rol: 'soluk' } : { metin: usdPnl(x), rol: yonRolu(x) });
const yonluP1x = (p: number): Hucre => ({ metin: pnl(p), rol: pnlRolu(p) });
const duz = (m: string): Hucre => ({ metin: m, rol: 'metin' });

/**
 * Kare 3 tablosu (iOS `SKP14Tablo.satirlar`) — sütun 1 DÜZ, sütun 2 HIZLI. `canliVar` false → DEĞER ve NET «—» soluk;
 * dolumlardan gelen ort · adet · nakit · dolum · ücret · en kötü kalır.
 */
export const kosuSatirlari = (g: Pick<P14GorunurDurum, 'plan' | 'planlar'>, canliVar: boolean, ucretOrani: number | null): TabloSatiri[] => {
  const [a, b] = [g.planlar.flat, g.planlar.paced];
  const q = adetHanesi(g.plan.sembol);
  const canli = (x: number | null): number | null => (canliVar ? x : null);
  const ort = (x: number | null): Hucre => (x === null ? { metin: BOS, rol: 'soluk' } : duz(piyasaFiyati(x)));
  const deger = (x: number | null): Hucre => ({ metin: x === null ? BOS : usd(x), rol: canliVar ? 'metin' : 'soluk' });
  return [
    { etiket: t('sk.train.ikiplan.ortUcret'), simdi: ort(a.ort), parcali: ort(b.ort) },
    { etiket: kisaAd(g.plan.sembol), simdi: duz(adetMetni(a.adet, q)), parcali: duz(adetMetni(b.adet, q)) },
    { etiket: t('sk.train.p14.karne.kalanNakit'), simdi: duz(para(a.kalanP1x)), parcali: duz(para(b.kalanP1x)) },
    { etiket: t('sk.train.ikiplan.deger'), simdi: deger(canli(a.deger)), parcali: deger(canli(b.deger)) },
    { etiket: t('sk.train.p14.karne.dolum'), simdi: duz(tam(a.dolumSayisi)), parcali: duz(tam(b.dolumSayisi)) },
    { etiket: ucretEtiketi(ucretOrani), simdi: duz(eksiP1x(a.ucretP1x)), parcali: duz(eksiP1x(b.ucretP1x)) },
    { etiket: t('sk.train.ikiplan.net'), simdi: yonluUsd(canli(a.net)), parcali: yonluUsd(canli(b.net)) },
    { etiket: t('sk.train.ikiplan.enKotuKisa'), simdi: yonluUsd(a.enKotu), parcali: yonluUsd(b.enKotu) },
  ];
};
/** PICK sütunu: sunucunun `plan.secim`i → sütun sırası (0 DÜZ · 1 HIZLI); tanınmazsa `null`. */
export const secimSutunu = (s: string): number | null => {
  const i = P14_PLANLAR.indexOf(s as P14PlanAnahtari);
  return i < 0 ? null : i;
};

// ── Kare 4 · karne (iOS `SKP14Karnesi`) ─────────────────────────────────────

export type P14KarneHali = {
  ondeEtiketi: string;
  rozet: string;
  onde: { metin: string; rol: HucreRolu } | null;
  fark: string;
  alt: string;
  ust: TabloSatiri[];
  alt2: TabloSatiri[];
  ucuzAdim: string;
  voidAdim: string;
  secim: string;
};

/** Önde planın yönünde fark (`defterFarki.farkP1x` = hızlı − düz NET, P1X); berabere → `NEAR TIE $x`. */
export const karneFarki = (k: Pick<P14Karnesi, 'defterFarki'>, onde: P14PlanAnahtari | null): string => {
  const f = k.defterFarki.farkP1x;
  if (onde === 'paced') return pnl(f);
  if (onde === 'flat') return pnl(-f);
  return tf('sk.train.ikiplan.berabere', para(Math.abs(f)));
};
export const ucuzAdimMetni = (k: Pick<P14Karnesi, 'ucuzAdim' | 'plan'>): string => {
  const n = `${tam(k.ucuzAdim)} / ${tam(k.plan.adimSayisi)}`;
  const d = k.plan.nakitTukendiAdim;
  return d === null ? n : `${n} · ${tf('sk.train.p14.karne.nakitTukendi', tam(d + 1))}`;
};
export const voidAdimMetni = (k: Pick<P14Karnesi, 'voidAdim' | 'plan'>): string => {
  const v = tam(k.voidAdim);
  return k.plan.kayittanAdim > 0 ? `${v} · ${tf('sk.train.p14.karne.kayittan', tam(k.plan.kayittanAdim))}` : v;
};

/** Karnenin P14 DTO'su (üretilmiş okuyucu); P14 değilse ya da çözülemezse `null`. */
export const p14KarnesiOku = (karne: HamNesne): P14Karnesi | null => karneOku.P14(karne);

/** Kare 4 hâli; karne P14 değilse `null`. */
export const p14KarneHali = (karne: HamNesne, ucretOrani: number | null): P14KarneHali | null => {
  const k = p14KarnesiOku(karne);
  if (!k) return null;
  const s = k.plan;
  const ondeHam = k.defterFarki.onde;
  const onde: P14PlanAnahtari | null = ondeHam === 'flat' ? 'flat' : ondeHam === 'paced' ? 'paced' : null;
  const [a, b] = [s.planlar.flat, s.planlar.paced];
  const q = adetHanesi(s.plan.sembol);
  const ort = (x: number | null): Hucre => (x === null ? { metin: BOS, rol: 'soluk' } : duz(piyasaFiyati(x)));
  return {
    ondeEtiketi: onde !== null ? t('sk.train.ikiplan.ondeBitis') : t('sk.train.ikiplan.bitis'),
    rozet: `${kisaAd(s.plan.sembol)} · ${tam(s.plan.adim)} × ${kisaAralik(s.plan.aralik, dil())}`,
    onde: onde !== null ? { metin: p14PlanAdi(onde) ?? BOS, rol: P14_HUCRE_ROLU[onde] } : null,
    fark: karneFarki(k, onde),
    // Onay 233: P14'ün kendi satırı «nakit … · bitiş fiyatı …».
    alt: tf('sk.train.p14.karne.nakitBitis', fiyatHane(s.plan.tutar, 0), piyasaFiyati(s.bitisFiyati)),
    ust: [
      { etiket: t('sk.train.ikiplan.ortUcret'), simdi: ort(a.ort), parcali: ort(b.ort) },
      { etiket: kisaAd(s.plan.sembol), simdi: duz(adetMetni(a.adet, q)), parcali: duz(adetMetni(b.adet, q)) },
      { etiket: t('sk.train.p14.karne.kalanNakit'), simdi: duz(usd(a.kalanNakit)), parcali: duz(usd(b.kalanNakit)) },
      { etiket: t('sk.train.ikiplan.sonDeger'), simdi: duz(usd(a.sonDeger)), parcali: duz(usd(b.sonDeger)) },
      { etiket: t('sk.train.ikiplan.brut'), simdi: yonluP1x(a.brutP1x), parcali: yonluP1x(b.brutP1x) },
      { etiket: ucretEtiketi(ucretOrani), simdi: duz(eksiP1x(a.ucretP1x)), parcali: duz(eksiP1x(b.ucretP1x)) },
      { etiket: t('sk.train.ikiplan.net'), simdi: yonluP1x(a.netP1x), parcali: yonluP1x(b.netP1x) },
      { etiket: t('sk.train.p14.karne.dolum'), simdi: duz(tam(a.dolumSayisi)), parcali: duz(tam(b.dolumSayisi)) },
    ],
    alt2: [
      { etiket: t('sk.train.ikiplan.enKotu'), simdi: yonluUsd(a.enKotu), parcali: yonluUsd(b.enKotu) },
      { etiket: t('sk.train.ikiplan.enIyi'), simdi: yonluUsd(a.enIyi), parcali: yonluUsd(b.enIyi) },
    ],
    ucuzAdim: ucuzAdimMetni(k),
    voidAdim: voidAdimMetni(k),
    secim: p14PlanAdi(s.plan.secim) ?? BOS,
  };
};

/** Sabit karne notu (pilot kare 4 son satır). */
export const sabitNot = (): string => t('sk.train.p14.karne.not');

