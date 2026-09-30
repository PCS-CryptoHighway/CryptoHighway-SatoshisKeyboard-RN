/**
 * SK kabuk sözleşmesi — TİPLİ okuyucu (A-10).
 *
 * Veri `sozlesme/skDunya.json`dadır ve ÜRETİLİR (`tools/sk-kabuk/sozlesme-cikar.mjs`,
 * kaynak iOS `SKDunya.swift` + `SKYol.swift` + `SKCekmeceIcerigi.swift`).
 * Bu dosya listeyi YENİDEN YAZMAZ; yalnız tip verir ve iOS'un aynı adlı
 * yardımcılarını (`ray(_:)`, `pil`, `etiket(mod:)`, `SKDilAnahtari.slug`)
 * taşır. İki tarafta iki liste olsaydı bir gün ayrışırlardı (plan §0.3:
 * ray listesi bir KARARDIR).
 */
import sozlesmeJson from './sozlesme/skDunya.json';

export type SkDunyaAdi = 'terminal' | 'train' | 'keyboard' | 'signal' | 'pro';
export type SkMod = 'fun' | 'ranked';
export type SkKendiTusu = 'tepeYenile' | 'coinDongusu';

export type SkCipHedefi =
  | { tur: 'kok' }
  | { tur: 'yol'; yol: SkYol }
  | { tur: 'henuzYok'; tas: string };

export type SkCip = { ad: string; hedef: SkCipHedefi };
export type SkPilSecenegi = { anahtar: string; etiket: string };
export type SkPil = { secenekler: SkPilSecenegi[]; bilgiKimligi: string };

export type SkDunya = {
  ad: SkDunyaAdi;
  m0Konum: string;
  yigin: string;
  /** `null` = terminal: tuşun adı modun adıdır (§0.3). */
  etiket: string | null;
  ikon: string | { fun: string; ranked: string };
  kendiTusu: SkKendiTusu;
  pil: SkPil;
  /** pil değeri → ray adı; eşleşmeyen değer `varsayilan`a düşer. */
  ray: Record<string, string> & { varsayilan: string };
};

export type SkCekmeceBolumu = { baslik: string; satirlar: SkCip[] };

type Sozlesme = {
  dunyalar: SkDunya[];
  raylar: Record<string, SkCip[]>;
  yollar: string[];
  cekmece: { skFazlasi: SkCip[]; bolumler: SkCekmeceBolumu[] };
  sayim: { dunya: number; pil: number; ray: number; cip: number; yol: number };
};

export const SOZLESME = sozlesmeJson as unknown as Sozlesme;

/** iOS `SKYol`un 60 vakası, sırasıyla. */
export const SK_YOLLAR = SOZLESME.yollar as readonly string[];
export type SkYol = (typeof SK_YOLLAR)[number];

export const SK_DUNYALAR: readonly SkDunya[] = SOZLESME.dunyalar;

export const dunya = (ad: SkDunyaAdi): SkDunya => {
  const d = SK_DUNYALAR.find(x => x.ad === ad);
  if (!d) throw new Error(`sözleşmede dünya yok: ${ad}`);
  return d;
};

/** iOS `SKDunya.ray(_:)` — bu dünyanın, verilen pil değerindeki rayı. */
export const ray = (ad: SkDunyaAdi, pilDegeri: string): SkCip[] => {
  const d = dunya(ad);
  const rayAdi = d.ray[pilDegeri] ?? d.ray.varsayilan;
  return SOZLESME.raylar[rayAdi] ?? [];
};

/** iOS `SKPil.varsayilan` — kayıt yoksa bu doğar. */
export const pilVarsayilani = (ad: SkDunyaAdi): string => dunya(ad).pil.secenekler[0].anahtar;

export const pilSecenegiMi = (ad: SkDunyaAdi, deger: string): boolean =>
  dunya(ad).pil.secenekler.some(s => s.anahtar === deger);

/** iOS `SKMod.tusAdi` — büyük harfi ROL verir, bu dize değil. */
export const modTusAdi = (mod: SkMod): string => (mod === 'fun' ? 'Fun' : 'Ranked');

/** iOS `SKDunya.etiket(mod:)` — yalnız `terminal` moddan okur. */
export const dunyaEtiketi = (ad: SkDunyaAdi, mod: SkMod): string =>
  dunya(ad).etiket ?? modTusAdi(mod);

/**
 * iOS `SKDilAnahtari.slug` — ada bakıp anahtar üreten TEK yer, birebir:
 * küçük harf · `·` boşluk olur · boşlukla bölünür · parça başına yalnız ASCII
 * harf/rakam/`_` kalır · boş parça düşer · `.` ile birleşir.
 *   "STREAK & QUESTS" → "streak.quests" · "SK·AI" → "sk.ai" · "DŌJŌ" → "dj"
 */
export const dilSlug = (ad: string): string =>
  ad
    .toLowerCase()
    .replace(/·/g, ' ')
    .split(' ')
    .map(p => p.replace(/[^a-z0-9_]/g, ''))
    .filter(p => p.length > 0)
    .join('.');

export const cipDilAnahtari = (cip: SkCip) => 'sk.cip.' + dilSlug(cip.ad);
export const cekmeceDilAnahtari = (satir: SkCip) => 'sk.cekmece.' + dilSlug(satir.ad);
export const pilDilAnahtari = (secenek: SkPilSecenegi) => 'sk.pil.' + dilSlug(secenek.anahtar);
export const bolumDilAnahtari = (baslik: string) => 'sk.bolum.' + dilSlug(baslik);
export const sekmeDilAnahtari = (ad: SkDunyaAdi, mod: SkMod) =>
  'sk.sekme.' + dilSlug(dunyaEtiketi(ad, mod));

/** Çekmecede ADI GEÇEN her yol — iOS `SKCekmeceIcerigi.kapsananYollar`. */
export const kapsananYollar = (): Set<SkYol> => {
  const k = new Set<SkYol>();
  const topla = (c: SkCip) => {
    if (c.hedef.tur === 'yol') k.add(c.hedef.yol);
  };
  SOZLESME.cekmece.bolumler.forEach(b => b.satirlar.forEach(topla));
  SK_DUNYALAR.forEach(d => d.pil.secenekler.forEach(s => ray(d.ad, s.anahtar).forEach(topla)));
  return k;
};
