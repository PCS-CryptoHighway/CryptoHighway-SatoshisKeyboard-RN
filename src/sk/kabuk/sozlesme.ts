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
/** `varsayilan`: iOS `SKPil.varsayilan` (I4-K2: `acikVarsayilan ?? secenekler[0]`; Train = DŌJŌ). */
export type SkPil = { secenekler: SkPilSecenegi[]; bilgiKimligi: string; varsayilan: string };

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

export type SkProPiyasasi = { coin: string; piyasalar: SkPilSecenegi[] };

type Sozlesme = {
  dunyalar: SkDunya[];
  /** iOS `SKDunya.proPiyasalari` — coin → piyasalar (BTC · ETH/PAXG · SOL/KEY). */
  proPiyasalari: SkProPiyasasi[];
  raylar: Record<string, SkCip[]>;
  yollar: string[];
  /** iOS `SKRayKoku` — ray çipi DÜNYA İÇİNDE açılan yollar (M3 · I4-A · I4-K2 kabuk 2 · K6 Train kökleri). */
  icerideAcilanlar: { m3: string[]; m4: string[]; kabuk2: string[]; train: string[]; chEkranlari: string[] };
  cekmece: { skFazlasi: SkCip[]; bolumler: SkCekmeceBolumu[] };
  sayim: { dunya: number; pil: number; ray: number; cip: number; yol: number };
};

export const SOZLESME = sozlesmeJson as unknown as Sozlesme;

/** iOS `SKYol`un 89 vakası, sırasıyla (M2/M3/M4 + I4-K2 + D-a `dailyQuests` + K6 Train dahil). */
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

/** iOS `SKPil.varsayilan` — kayıt yoksa bu doğar (Pro: açılış coin'inin ilk piyasası; Train: DŌJŌ, I4-K2). */
export const pilVarsayilani = (ad: SkDunyaAdi): string => dunya(ad).pil.varsayilan;

/** Pro'nun coin sırası — tekrar basış döngüsü (iOS Y4d: BTC → ETH → SOL). */
export const PRO_COINLER: readonly string[] = SOZLESME.proPiyasalari.map(p => p.coin);

/** iOS `SKDunya.proPili(coin:)` — coin'in piyasa pili; tanınmayan coin ilk coin'e düşer. */
export const proPili = (coin: string): SkPil => {
  const secenekler = (SOZLESME.proPiyasalari.find(p => p.coin === coin) ?? SOZLESME.proPiyasalari[0]).piyasalar;
  return { secenekler, bilgiKimligi: dunya('pro').pil.bilgiKimligi, varsayilan: secenekler[0].anahtar };
};

/** iOS `SKDunya.proCoin(piyasa:)` — `PAXG` → `ETH`, `KEY` → `SOL`; bilinmeyen → `undefined`. */
export const proCoinBul = (piyasa: string): string | undefined =>
  SOZLESME.proPiyasalari.find(p => p.piyasalar.some(s => s.anahtar === piyasa))?.coin;

/** iOS `SKDunya.pil(proCoin:)` — Pro'da seçili coin'in piyasaları, ötekilerde sabit pil. */
export const dunyaPili = (ad: SkDunyaAdi, proCoin: string): SkPil =>
  ad === 'pro' ? proPili(proCoin) : dunya(ad).pil;

/** Değer bu dünyanın pilinde var mı. Pro'da BÜTÜN piyasalar (coin'den bağımsız). */
export const pilSecenegiMi = (ad: SkDunyaAdi, deger: string): boolean =>
  ad === 'pro' ? proCoinBul(deger) !== undefined : dunya(ad).pil.secenekler.some(s => s.anahtar === deger);

/** iOS `SKRayKoku.icindeAcilir` — ray çipi dünya içinde mi açılır (saf küme). */
const ICERIDE = new Set<string>([
  ...SOZLESME.icerideAcilanlar.m3, ...SOZLESME.icerideAcilanlar.m4, ...SOZLESME.icerideAcilanlar.kabuk2,
  ...SOZLESME.icerideAcilanlar.train, ...SOZLESME.icerideAcilanlar.chEkranlari,
]);
export const icindeAcilir = (yol: SkYol): boolean => ICERIDE.has(yol);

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

/**
 * Bir yolun ADI ve dil anahtarı — onu çizen ilk çipten (ray) ya da çekmece
 * satırından. Boş kök başlığını buradan alır: iOS kökleri de çipin kendi
 * anahtarını kullanır (`sk.cip.council`, `sk.cekmece.lfk`), ikinci ad doğmaz.
 */
export const yolAdi = (yol: SkYol): { ad: string; dilAnahtari: string } | undefined => {
  const eslesir = (c: SkCip) => c.hedef.tur === 'yol' && c.hedef.yol === yol;
  for (const r of Object.values(SOZLESME.raylar)) {
    const c = r.find(eslesir);
    if (c) return { ad: c.ad, dilAnahtari: cipDilAnahtari(c) };
  }
  const satirlar = [...SOZLESME.cekmece.skFazlasi, ...SOZLESME.cekmece.bolumler.flatMap(b => b.satirlar)];
  const c = satirlar.find(eslesir);
  return c ? { ad: c.ad, dilAnahtari: cekmeceDilAnahtari(c) } : undefined;
};
