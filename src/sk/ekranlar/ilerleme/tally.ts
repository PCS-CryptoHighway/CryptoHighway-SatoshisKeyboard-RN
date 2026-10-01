/**
 * THE TALLY — saf çekirdek (A-18; iOS `Components/Tally/TallyCekirdegi.swift`).
 *
 * İstemci hiçbir vuruş ÜRETMEZ: toplam, izler ve çekilmiş nişanlar sunucudan
 * gelir. Buradaki tablolar yalnız GÖSTERİM ve TUTARLILIK denetimi içindir;
 * sunucunun eşikleri yanıtta da gelir ve `tutarliMi` ikisini karşılaştırır —
 * ayrışırlarsa döküm basılmaz, yalnız toplam basılır.
 */
import type { TallyDefteri } from './tipler';

export type TallyAilesi = 'chain' | 'gild' | 'relic' | 'line';
const AILELER: readonly TallyAilesi[] = ['chain', 'gild', 'relic', 'line'];

export const TallyTablosu = {
  zincirBasamaklari: [
    { esik: 1, vurus: 10 },
    { esik: 10, vurus: 20 },
    { esik: 100, vurus: 40 },
    { esik: 500, vurus: 60 },
    { esik: 1000, vurus: 80 },
  ],
  yaldizVurusu: 30,
  relikVurusu: 10,
  hatVurusu: 50,
  /** iOS `IdentityAppearanceSlot.ustaEsik` — yaldız için giyilmiş zincir sayısı. */
  ustaEsik: 25,
} as const;

export type TallyDugumu = { sira: number; esik: number; sigilId: string };
export type TallyDugumDurumu = 'kilitli' | 'bekliyor' | 'cekildi';

export const TallyHatti = {
  dugumler: [
    { sira: 1, esik: 10, sigilId: 'one-stroke' },
    { sira: 2, esik: 30, sigilId: 'the-gate' },
    { sira: 3, esik: 60, sigilId: 'gilt-stroke' },
    { sira: 4, esik: 100, sigilId: 'the-shelf' },
    { sira: 5, esik: 200, sigilId: 'the-count' },
    { sira: 6, esik: 350, sigilId: 'the-patient-hand' },
    { sira: 7, esik: 600, sigilId: 'the-long-wall' },
    { sira: 8, esik: 1000, sigilId: 'full-tally' },
  ] as readonly TallyDugumu[],
  get sayi() {
    return this.dugumler.length;
  },
  get sonEsik() {
    return this.dugumler[this.dugumler.length - 1].esik;
  },
  sonraki(vurus: number): TallyDugumu | undefined {
    return this.dugumler.find(d => d.esik > vurus);
  },
  ulasilan(vurus: number): number {
    return this.dugumler.filter(d => vurus >= d.esik).length;
  },
  durum(d: TallyDugumu, vurus: number, cekilenler: ReadonlySet<number>): TallyDugumDurumu {
    if (cekilenler.has(d.sira)) return 'cekildi';
    return vurus >= d.esik ? 'bekliyor' : 'kilitli';
  },
  bekleyenler(vurus: number, cekilenler: ReadonlySet<number>): TallyDugumu[] {
    return this.dugumler.filter(d => this.durum(d, vurus, cekilenler) === 'bekliyor');
  },
  kilometreTasiMi(d: TallyDugumu): boolean {
    return d.sira === this.dugumler.length;
  },
};

/** Nişan → glif (iOS `TallySigilleri`). */
export const SIGIL_GLIFI: Record<string, string> = {
  'one-stroke': 'line.diagonal',
  'the-gate': 'number',
  'gilt-stroke': 'sparkle',
  'the-shelf': 'books.vertical.fill',
  'the-count': 'sum',
  'the-patient-hand': 'hand.raised.fill',
  'the-long-wall': 'rectangle.split.3x1.fill',
  'full-tally': 'checkmark.seal.fill',
};
export const sigilGlifi = (id: string) => SIGIL_GLIFI[id] ?? 'circle';

/**
 * Döküm tutarlı mı: her olay pozitif ve bilinen ailede · toplam = olayların
 * toplamı · düğüm eşikleri ve tavan istemcinin tablosuyla aynı.
 */
export const tutarliMi = (d: TallyDefteri): boolean => {
  let toplam = 0;
  for (const o of d.events) {
    if (o.strokes <= 0) return false;
    if (!AILELER.includes(o.family.toLowerCase() as TallyAilesi)) return false;
    toplam += o.strokes;
    if (!Number.isSafeInteger(toplam)) return false;
  }
  if (toplam !== d.strokes) return false;
  const esikler = TallyHatti.dugumler.map(x => x.esik);
  if (d.knots.length !== esikler.length || d.knots.some((k, i) => k !== esikler[i])) return false;
  return d.ceiling === TallyHatti.sonEsik;
};

export const cekilenler = (d: TallyDefteri): Set<number> => new Set(d.drawn.map(x => x.knot));

/** Tören kartı — başlık/ad/açıklama dil anahtarları (iOS `TallyKutlama.kart`). */
export const tallyToreni = (d: TallyDugumu) => ({
  id: `tally-knot-${d.sira}`,
  baslikAnahtari: 'tally.title',
  adAnahtari: `tally.sigil.${d.sigilId}.name`,
  aciklamaAnahtari: `tally.sigil.${d.sigilId}.lore`,
  glif: sigilGlifi(d.sigilId),
  kilometreTasi: TallyHatti.kilometreTasiMi(d),
});
