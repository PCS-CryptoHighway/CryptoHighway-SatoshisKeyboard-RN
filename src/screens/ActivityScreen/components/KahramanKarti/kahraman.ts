/**
 * Activity KAHRAMAN KARTI hesabı (Blok 144) — iOS fac13623 `CharacterHeroCard`ın
 * hesaplanan alanları, RN'siz ve saf.
 *
 * Üç bağ ekseni tek panelde: KARAKTER (rütbe kaşı + unvan + ustalık sicili) ·
 * KOLEKSİYON (kuşanılan hattın 5 yuvası) · YOLCULUK (seri + bakiye + anıt).
 *
 * ═══ SAHTE SAYI YOK ═══
 *   · seri: `/intel/progress` okunmadıysa `null` → pil "—" (iOS 10-08 "okunamayan
 *     sayı 0 basılmaz"); kırık seri `DurustSeri` ile 0 (DAY ONE)
 *   · sahip sayısı: envanter okunmadıysa `undefined` → sayaç "—" (eksik liste boş
 *     liste değildir); kuşanılmamış hatta yuva yok (iOS `loadout = []`)
 *   · ustalık sicili: başarım listesi ancak üç kaynağı da okunduysa (`undefined`
 *     değilse) hesaplanır — kısmi veriyle "1 OF 22" eksik sayım olurdu
 *   · anıt: nişan yalnız gerçek değer > 0 ise; PEAK COMBO iOS'ta cihaz-yerel
 *     `lfaPeakCombo`dan gelir ve RN'de o rekoru yazan yok → verilmezse nişan yok
 */
import { DurustSeri, kisaSayi } from '../../../../sk/ekranlar/ilerleme/kurallar';
import { cogul, t } from '../../../../sk/ekranlar/ilerleme/dil';
import { HAT_DOKTRINI, HAT_KODLARI, HAT_UNVANI, type KimlikHatti } from '../../../../sk/ekranlar/salon/kimlik';
import type { Basarim, BasarimKategorisi } from '../../../../sk/ekranlar/ilerleme/basarimlar';
import type { SeriIlerlemesi } from '../../../../sk/ekranlar/ilerleme/tipler';
import type { SayiDili } from '../../../../sk/sayi/sayi';

/** iOS `@AppStorage("mastery.originStrand.v1")` — AsyncStorage'da aynı adla. */
export const ORIGIN_ANAHTARI = 'mastery.originStrand.v1';
/** iOS `DeedsMonument.kPrefix` — nişan başına all-time taban. */
export const ANIT_ONEKI = 'chronicle.hw.';
/** iOS `ownedCount == 5` — hattın parça sayısı. */
export const SET_BOYU = 5;

export type KahramanEsyasi = { itemCode?: string; quantity: number; imageUrl?: string };

export type KahramanGirdisi = {
  /** Kuşanılan hat (iOS `identityAmbienceLine`); `null` = kuşanılmamış (RONIN). */
  yururluk: KimlikHatti | null;
  /** Envanterin TAMAMI; okunmadıysa `undefined`. */
  esyalar: ReadonlyArray<KahramanEsyasi> | undefined;
  /** `GET /intel/progress`; okunmadıysa `undefined`. */
  ilerleme: SeriIlerlemesi | undefined;
  /** `basarimlariHesapla` çıktısı; kaynakları eksikse `undefined`. */
  basarimlar: ReadonlyArray<Basarim> | undefined;
  /** Cihazdaki origin damgası (`ORIGIN_ANAHTARI`). */
  origin: string | null;
  /** iOS `lfaPeakCombo` (cihaz-yerel); RN'de yazarı yok → verilmez. */
  zirveKombo?: number;
  dil: SayiDili;
  simdi?: Date;
};

export type Yuva = { kod: string; imageUrl?: string; /** `undefined` = envanter okunmadı. */ sahip: boolean | undefined };

/** iOS `Deed` — rune glifi + taşa oyulan değer + nişan adı + snapshot tam sayısı. */
export type Nisan = { anahtar: 'watch' | 'chains' | 'combo' | 'aps' | 'plays'; glif: string; deger: string; etiket: string; ham: number };

export type KahramanDurumu = {
  hat: KimlikHatti | null;
  rutbe: string;
  unvan: string;
  /** 5/5 — unvan KAZANILDI (altın; iOS `isEarned`). */
  kazanildi: boolean;
  ustalik: string | undefined;
  seri: number | null;
  yuvalar: Yuva[];
  sahipSayisi: number | undefined;
  altSatir: { metin: string; kopru: boolean };
  nisanlar: Nisan[];
  doktrin: string | undefined;
};

/** iOS sabit öncelik: combat > streak > forge > wealth > collector (eşitlikte ilk kazanır). */
const SIRA: readonly BasarimKategorisi[] = ['combat', 'streak', 'forge', 'wealth', 'collector'];

const EPITET: Record<BasarimKategorisi, string> = {
  combat: 'hero.epithet.combat',
  streak: 'hero.epithet.streak',
  forge: 'hero.epithet.forge',
  wealth: 'hero.epithet.wealth',
  collector: 'hero.epithet.collector',
};
const DAL_ADI: Record<BasarimKategorisi, string> = {
  combat: 'hero.strand.combat',
  streak: 'hero.strand.streak',
  forge: 'hero.strand.forge',
  wealth: 'hero.strand.wealth',
  collector: 'hero.strand.collector',
};
const dalMi = (v: unknown): v is BasarimKategorisi => typeof v === 'string' && (SIRA as readonly string[]).includes(v);

/** iOS `dominantStrand` — en çok sınav geçilen kategori; 0 açıksa yok. */
export const baskinDal = (l: ReadonlyArray<Basarim>): { dal: BasarimKategorisi; sayi: number } | undefined => {
  let en: { dal: BasarimKategorisi; sayi: number } | undefined;
  for (const dal of SIRA) {
    const sayi = l.filter(b => b.kategori === dal && b.acik).length;
    if (sayi > (en?.sayi ?? 0)) en = { dal, sayi };
  }
  return en;
};

/** iOS `stampOriginStrandIfNeeded` — damga boşken ve baskın dal ≥ 2 iken yazılacak değer; yoksa `null`. */
export const originDamgasi = (origin: string | null, l: ReadonlyArray<Basarim> | undefined): BasarimKategorisi | null => {
  if (origin || !l) return null;
  const b = baskinDal(l);
  return b && b.sayi >= 2 ? b.dal : null;
};

/** iOS `masteryRecord`. */
const ustalikKaydi = (l: ReadonlyArray<Basarim> | undefined, origin: string | null): string | undefined => {
  if (!l) return undefined;
  const acik = l.filter(b => b.acik).length;
  if (acik === 0) return undefined;
  const b = baskinDal(l);
  if (!b || b.sayi < 2) return t('hero.trials.passed', acik, l.length);
  if (dalMi(origin) && origin !== b.dal) return t('chronicle.rose', t(DAL_ADI[origin]), t(DAL_ADI[b.dal]));
  return t(EPITET[b.dal]);
};

/** iOS `chronicle` — dört `/intel/progress` rekoru + cihaz combo zirvesi; yalnız > 0. */
const anit = (p: SeriIlerlemesi | undefined, zirveKombo: number | undefined, dil: SayiDili): Nisan[] => {
  if (!p) return [];
  const l: Nisan[] = [];
  if (p.longestStreak > 0) l.push({ anahtar: 'watch', glif: 'flame.fill', deger: String(p.longestStreak), etiket: t('chronicle.dayWatch'), ham: p.longestStreak });
  const c = p.longestChainCount;
  if (c !== undefined && c > 0) l.push({ anahtar: 'chains', glif: 'link', deger: String(c), etiket: t('chronicle.chains'), ham: c });
  if (zirveKombo !== undefined && zirveKombo > 0) {
    l.push({ anahtar: 'combo', glif: 'scope', deger: kisaSayi(zirveKombo, dil), etiket: t('chronicle.peakCombo'), ham: zirveKombo });
  }
  const a = p.bestPeakAps;
  if (a !== undefined && a > 0) {
    const ap = Math.floor(a); // GEREK-0864 — rozetle aynı yön
    l.push({ anahtar: 'aps', glif: 'bolt.fill', deger: String(ap), etiket: t('chronicle.peakAps'), ham: ap });
  }
  if (p.totalExecutions > 0) {
    l.push({ anahtar: 'plays', glif: 'circle.hexagongrid.fill', deger: kisaSayi(p.totalExecutions, dil), etiket: t('chronicle.plays'), ham: p.totalExecutions });
  }
  return l;
};

/**
 * iOS `DeedsMonument.detectNewCarveOnce` — kayıtlı tabana karşı İLK yükselen nişan.
 * Tabanı olmayan nişan (ilk ziyaret) yalnız tohumlanır: sahte "rekor" yok.
 */
export const yeniRekor = (nisanlar: ReadonlyArray<Nisan>, taban: Readonly<Record<string, number | undefined>>): Nisan['anahtar'] | null => {
  for (const n of nisanlar) {
    const once = taban[n.anahtar];
    if (once !== undefined && n.ham > once) return n.anahtar;
  }
  return null;
};

export const kahramanHesapla = (g: KahramanGirdisi): KahramanDurumu => {
  const hat = g.yururluk;
  const sahipler = g.esyalar
    ? new Map(g.esyalar.filter(e => e.quantity > 0 && e.itemCode).map(e => [e.itemCode as string, e.imageUrl]))
    : undefined;
  const yuvalar: Yuva[] = hat
    ? HAT_KODLARI[hat].map(kod => ({ kod, imageUrl: sahipler?.get(kod), sahip: sahipler ? sahipler.has(kod) : undefined }))
    : [];
  const sahipSayisi = hat ? (sahipler ? yuvalar.filter(y => y.sahip).length : undefined) : 0;
  const kazanildi = hat !== null && sahipSayisi === SET_BOYU;

  const rutbe = hat === null ? t('hero.rank.unsworn') : t(kazanildi ? 'hero.rank.earned' : 'hero.rank.aspirant');
  // iOS `loadoutFooter`: 3–4/5'te investiture köprüsü; kuşanılmamışa DURUM, aksi hâlde keşif.
  const altSatir =
    hat !== null && sahipSayisi !== undefined && sahipSayisi >= 3 && sahipSayisi < SET_BOYU
      ? { metin: cogul('relic.bridge', SET_BOYU - sahipSayisi, HAT_UNVANI[hat]), kopru: true }
      : { metin: t(hat === null ? 'identity.loadout.footer.unsworn' : 'identity.loadout.footer.equip'), kopru: false };

  return {
    hat,
    rutbe,
    unvan: hat ? HAT_UNVANI[hat] : 'RONIN',
    kazanildi,
    ustalik: ustalikKaydi(g.basarimlar, g.origin),
    seri: g.ilerleme ? DurustSeri.gosterilecek(g.ilerleme.currentStreak, g.ilerleme.lastActiveDate, g.simdi) : null,
    yuvalar,
    sahipSayisi,
    altSatir,
    nisanlar: anit(g.ilerleme, g.zirveKombo, g.dil),
    doktrin: hat ? HAT_DOKTRINI[hat] : undefined,
  };
};
