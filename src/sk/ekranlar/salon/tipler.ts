/**
 * Oyun salonu (A-21) — Server yanıtlarının tipleri.
 *
 * Kaynak (salt okundu): Server `sk` › `src/features/fightarena/fightarena.service.ts`
 * (`FightArenaHomeResult` · `FightArenaStartResult` · `FightArenaFinishResult`),
 * `features/showcase/showcase.service.ts`, `features/user/cosmetic-purchase.service.ts`,
 * `features/tme/tme.service.ts`; iOS `FightArenaService.swift` · `ShowcaseService.swift` ·
 * `CosmeticService.swift` · `TrueMind.swift` aynı şekli çözer.
 * Alan adları `sozlesme/server-ayna.json` ile nöbetlenir (`__tests__/sk-salon/sozlesme.test.ts`).
 */

export type DovusFiili = 'STRIKE' | 'PARRY' | 'ART';
export const DOVUS_FIILLERI: readonly DovusFiili[] = ['STRIKE', 'PARRY', 'ART'];

export type KataOlayi = { atMs: number; verb: DovusFiili };
export type BantGirdisi = { tMs: number; verb: DovusFiili };

export type Kata = {
  id: string;
  index: number;
  title: string;
  line: string;
  chartVersion: number;
  bpm: number;
  durationMs: number;
  events: KataOlayi[];
};

export type EvKatasi = {
  id: string;
  index: number;
  title: string;
  line: string;
  eventCount: number;
  durationMs: number;
  locked: boolean;
  bestScore: number;
  bestBand: string | null;
  clears: number;
  firstClear: boolean;
};

export type GunlukSlotlar = {
  fullSlotsUsed: number;
  fullSlots: number;
  halfSlots: number;
  nextRewardPercent: number;
};

/** `GET /fight-arena/home` — `available:false` iken yalnız `serverNow` gelir. */
export type ArenaEvi = {
  available: boolean;
  serverNow: string;
  dayKey?: string;
  daily?: GunlukSlotlar;
  rewardTable?: Record<string, number>;
  katas?: EvKatasi[];
};

/** `POST /fight-arena/run/start`. */
export type KosuBasladi = {
  runId: string;
  serverNow: string;
  kata: Kata;
  bestTape: BantGirdisi[] | null;
  nextRewardPercent: number;
};

/** Sunucunun "bu bout merdiveni AÇTI" bildirimi; yalnız ilk temizlemede dolu. */
export type AcilanKata = { id: string; index: number; title: string };

/** `POST /fight-arena/run/finish` — skor sunucunun yeniden oynatmasıdır. */
export type KosuBitti = {
  scored: boolean;
  alreadyScored?: boolean;
  score: number;
  scorePercent: number;
  band: string;
  perfects: number;
  hits: number;
  misses: number;
  rewardGold: number;
  rewardSlot: number | null;
  rewardPercent: number;
  defeated: boolean;
  firstClear: boolean;
  newBest: boolean;
  bestScore: number;
  unlockedKata: AcilanKata | null;
};

/** `GET/POST /showcase` — sarmalayıcısız `{ badge, items }`. */
export type VitrinKalemi = {
  id: string;
  itemId?: string | null;
  quantity?: number | null;
  level?: number | null;
  name: string;
  imageUrl: string;
};
export type Vitrin = { badge?: { setComplete?: boolean } | null; items: VitrinKalemi[] };

/** `GET /users/me/cosmetics` — fiyat, tavan ve palet SUNUCUDAN. */
export type KozmetikKatalog = {
  showcase: { slots: number; bonus: number; maxBonus: number; nextPriceGold: number | null };
  nameColor: { current: string | null; palette: string[]; priceGold: number };
};
/** `POST /users/me/cosmetics/showcase-slot` — makbuz. */
export type KozmetikMakbuz = { spentGold: number; showcaseSlots?: number | null; nameColor?: string | null };

/**
 * `GET /tme/home` (Server `tme.service.ts` `TmeHome`; iOS `Model/TrueMind.swift`). Dōjō odası
 * yalnız `available` + `state.streakDays` okur; Activity TRUE MIND kartı (Blok 147) gerisini.
 * Kart yalnız alanların TAMAMI geldiyse çizer (iOS `Decodable` eksik alanda `home = nil` olur).
 */
export type TmeEvi = {
  available: boolean;
  dayKey?: string | null;
  state?: { streakDays: number; willDays?: number; sessionTarget?: number; mindScore?: number };
  today?: { remaining: number; sittingsReached: number };
  league?: { name: string; slipping: boolean };
  debt?: { amount: number; tier: string };
  stand?: { run: number; lifetime: number; peak: number; capToday: number; chainOpen: boolean };
  askLine?: string;
  namingLine?: string | null;
  ctaRoute?: string | null;
  ctaLabel?: string | null;
};

/** `GET /users/:id/items` satırı — kimlik hesabının okuduğu alanlar (iOS `UserItem`). */
export type SalonEsyasi = {
  id: string;
  itemId: string;
  itemCode?: string;
  quantity: number;
  availableQuantity: number;
  level?: number;
  name: string;
  imageUrl: string;
  masteryCount?: number | null;
  gildedAt?: string | null;
  origin?: string | null;
};
