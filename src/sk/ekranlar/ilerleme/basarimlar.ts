/**
 * Başarım kataloğu (A-18; iOS `AchievementsViewModel.recompute` + `Model/Achievement.swift`).
 *
 * İstemcide hesaplanır, sunucu turu yok — kaynak alanlar sunucunun:
 *   · seri rozetleri `longestStreak` okur (MONOTONİK; `currentStreak` kırılınca
 *     sıfırlanır ve kazanılan rozet yeniden KİLİTLİ görünürdü — 2026-09-13)
 *   · zincir rozetleri `longestChainCount` okur (aynı gerekçe, 2026-08-12)
 *   · APS AŞAĞI yuvarlanır (GEREK-0864: 29,5 APS 30'luk rozeti açmaz)
 *   · cüzdan `usdBalance` (= sunucunun `p1xBalance`ı, `wallet.wire.ts`)
 *   · envanter `itemCode` · `availableQuantity` · `level`
 * Ad = kazanılan UNVAN (iki dilde EN), açıklama çevrilir: `ach.<id>.title|desc`.
 */
import { t } from './dil';

export type BasarimKategorisi = 'combat' | 'streak' | 'forge' | 'wealth' | 'collector';
export const KATEGORILER: readonly BasarimKategorisi[] = ['combat', 'streak', 'forge', 'wealth', 'collector'];

/** iOS `AchievementCategory.color` — tema rolü ya da tema dışı kimlik hex'i. */
export const KATEGORI_RENGI: Record<BasarimKategorisi, { rol: 'zarar' | 'vurgu' | 'menekse' } | { hex: string }> = {
  combat: { rol: 'zarar' }, // brandRed
  streak: { hex: 'F97316' }, // tierAncient
  forge: { hex: 'FFD700' }, // brandGold
  wealth: { rol: 'vurgu' }, // brandCyan
  collector: { rol: 'menekse' }, // brandPurple
};
export const KATEGORI_GLIFI: Record<BasarimKategorisi, string> = {
  combat: 'scope',
  streak: 'flame.fill',
  forge: 'sparkles',
  wealth: 'diamond.fill',
  collector: 'shippingbox.fill',
};
export const kategoriAdi = (k: BasarimKategorisi) => t(`ach.cat.${k}`);

export type Basarim = {
  id: string;
  baslik: string;
  aciklama: string;
  kategori: BasarimKategorisi;
  glif: string;
  esik: number;
  ilerleme: number;
  acik: boolean;
};

/** iOS `TierConstants` (Model/ItemTier.swift). */
export const KADEME = { standardMax: 10, paragonMax: 1010, ancientMax: 11010 } as const;

export type BasarimGirdisi = {
  /** `/intel/progress` — yoksa `undefined` (veri yok ≠ sıfır). */
  ilerleme?: { longestStreak: number; longestChainCount?: number; bestPeakAps?: number };
  /** Cüzdanın P1X bakiyesi (ondalık metin). */
  p1xBakiye?: string;
  /** Envanter kalemleri. */
  kalemler: ReadonlyArray<{ itemCode?: string; availableQuantity: number; level?: number }>;
};

const anahtar = (id: string) => id.replace(/-/g, '_');

const yap = (
  id: string,
  kategori: BasarimKategorisi,
  glif: string,
  esik: number,
  ilerleme: number,
  acik: boolean,
): Basarim => ({
  id,
  baslik: t(`ach.${anahtar(id)}.title`),
  aciklama: t(`ach.${anahtar(id)}.desc`),
  kategori,
  glif,
  esik,
  ilerleme,
  acik,
});

export const basarimlariHesapla = ({ ilerleme, p1xBakiye, kalemler }: BasarimGirdisi): Basarim[] => {
  const p1x = Number(p1xBakiye ?? '0');
  const bakiye = Number.isFinite(p1x) ? p1x : 0;
  const gold = kalemler.find(k => k.itemCode === 'GOLD')?.availableQuantity ?? 0;
  const toplamKalem = kalemler.reduce((s, k) => s + k.availableQuantity, 0);
  const usta = kalemler.filter(k => (k.itemCode ?? '').endsWith('_MASTER')).length;
  const enYuksek = kalemler.reduce((m, k) => Math.max(m, k.level ?? 0), 0);
  const kadim = kalemler.some(k => (k.level ?? 0) >= KADEME.paragonMax && (k.level ?? 0) < KADEME.ancientMax);
  const ilkel = kalemler.some(k => (k.level ?? 0) >= KADEME.ancientMax);
  const seri = ilerleme?.longestStreak ?? 0;
  const zincir = ilerleme?.longestChainCount ?? 0;
  const aps = Math.floor(ilerleme?.bestPeakAps ?? 0);
  const p1xIlerleme = Math.trunc(Math.min(bakiye, Number.MAX_SAFE_INTEGER));

  return [
    yap('combat-first-omegatsu', 'combat', 'scope', 1, zincir > 0 ? 1 : 0, zincir > 0),
    yap('combat-chains-10', 'combat', 'scope', 10, zincir, zincir >= 10),
    yap('combat-chains-100', 'combat', 'bolt.shield.fill', 100, zincir, zincir >= 100),
    yap('combat-chains-500', 'combat', 'infinity', 500, zincir, zincir >= 500),
    yap('combat-chains-1000', 'combat', 'crown.fill', 1000, zincir, zincir >= 1000),
    yap('combat-aps-30', 'combat', 'bolt.fill', 30, aps, aps >= 30),
    yap('combat-aps-50', 'combat', 'bolt.heart.fill', 50, aps, aps >= 50),
    yap('streak-3', 'streak', 'flame.fill', 3, seri, seri >= 3),
    yap('streak-7', 'streak', 'flame.fill', 7, seri, seri >= 7),
    yap('streak-30', 'streak', 'flame.circle.fill', 30, seri, seri >= 30),
    yap('streak-100', 'streak', 'crown.fill', 100, seri, seri >= 100),
    yap('streak-365', 'streak', 'infinity', 365, seri, seri >= 365),
    yap('forge-first', 'forge', 'sparkles', 1, enYuksek > 0 ? 1 : 0, enYuksek > 0),
    yap(
      'forge-paragon',
      'forge',
      'shield.lefthalf.filled',
      1,
      kadim || ilkel || enYuksek >= KADEME.standardMax ? 1 : 0,
      enYuksek >= KADEME.standardMax,
    ),
    yap('forge-ancient', 'forge', 'shield.fill', 1, kadim || ilkel ? 1 : 0, kadim || ilkel),
    yap('forge-primal', 'forge', 'crown.fill', 1, ilkel ? 1 : 0, ilkel),
    yap('wealth-p1x-1m', 'wealth', 'diamond.fill', 1_000_000, p1xIlerleme, bakiye >= 1_000_000),
    yap('wealth-p1x-1b', 'wealth', 'diamond.fill', 1_000_000_000, p1xIlerleme, bakiye >= 1_000_000_000),
    yap('wealth-gold-1k', 'wealth', 'circle.grid.cross.fill', 1_000, gold, gold >= 1_000),
    yap('collector-master-1', 'collector', 'star.fill', 1, usta, usta >= 1),
    yap('collector-master-3', 'collector', 'star.circle.fill', 3, usta, usta >= 3),
    yap('collector-100', 'collector', 'shippingbox.fill', 100, toplamKalem, toplamKalem >= 100),
  ];
};

/** Kilometre taşları — şiddet-ölçekli tören (iOS `milestoneIds`). */
export const KILOMETRE_TASLARI: ReadonlySet<string> = new Set([
  'combat-first-omegatsu',
  'combat-chains-500',
  'combat-chains-1000',
  'streak-100',
  'streak-365',
  'forge-primal',
  'wealth-p1x-1b',
  'collector-master-3',
]);

/** %75+ ilerlemiş kilitli rozet — "eşiğe yaklaştın" (statik). */
export const esigeYakin = (b: Basarim): boolean => !b.acik && b.esik > 0 && b.ilerleme / b.esik >= 0.75;

/**
 * İlk-geçiş tespiti (iOS `detectAndFireUnlocks`). Cihaz başına tek seferlik
 * işaret: `achievement.unlocked.<id>`; ilk hesapta (taban yokken) zaten açık
 * olanlar SESSİZCE mühürlenir (10+ tören yığını yok). Veri yokken ne
 * mühürlenir ne ateşlenir.
 */
export const ISARET_ONEKI = 'achievement.unlocked.';
export const TABAN_ANAHTARI = 'achievement.baseline.v1';

export const yeniAcilanlar = (
  liste: readonly Basarim[],
  veriVar: boolean,
  tabanVar: boolean,
  isaretli: ReadonlySet<string>,
): { muhurle: string[]; toren: Basarim[]; tabanKur: boolean } => {
  if (!veriVar && !tabanVar) return { muhurle: [], toren: [], tabanKur: false };
  const acik = liste.filter(b => b.acik && !isaretli.has(b.id));
  if (!tabanVar) return { muhurle: acik.map(b => b.id), toren: [], tabanKur: true };
  return { muhurle: acik.map(b => b.id), toren: acik, tabanKur: false };
};
