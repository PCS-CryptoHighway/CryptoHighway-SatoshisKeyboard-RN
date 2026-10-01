/**
 * Uyanış sözleşmesi (A-8) — Server `sk` uçlarının alan alan karşılığı.
 * iOS: `SKUyanisStrikeServisi` · `SKUyanisCuzdanServisi` · `SKUyanisArcadeServisi`
 * · `SKUyanisHesapKaydi` DTO'ları. Ekonomi sayısı istemcide YOK: pozisyonu,
 * gold'u, havuzu ve uzlaşmayı SUNUCU yazar; istemci yalnız çizer.
 *
 *   GET  /sk/onboarding                    → OnboardingDurumu
 *   POST /sk/onboarding/beat {beat}         · POST /sk/onboarding/complete
 *   POST /sk/onboarding/strike {side}       → StrikeAcilisi (201)
 *   GET  /sk/onboarding/strike/:id          → OPEN: StrikeCanli · değilse StrikeSonucu
 *   POST /sk/onboarding/strike/:id/close    → StrikeSonucu
 *   GET  /sk/wallet · POST /sk/wallet/link {provider} · POST /sk/wallet/defer
 *   GET  /sk/onboarding/arcade/round        · POST …/entry · GET …/entry/:id
 */

export type OnboardingDurumu = {
  lastBeat: string | null;
  startedAt?: string | null;
  completedAt?: string | null;
  completed: boolean;
};

export type StrikeTarafi = 'long' | 'short';

export type StrikeAcilisi = {
  strikeId: string;
  side: string;
  openedAt: string;
  endsAt: string;
  entryPrice: number;
  markAtOpen: number;
  margin: number;
  leverage: number;
  size: number;
  openFee: number;
  feeBps: number;
};

export type StrikeMaliyet = { open: number; impact: number; slippage: number; borrow: number; close: number; total: number };
export type StrikeAlanSatiri = { handle: string; pnlPct: number };
export type StrikeAlan = {
  strikers: number;
  windowHours: number;
  percentile: number | null;
  rankAfter: number;
  rankAtZero: number;
  top: StrikeAlanSatiri[];
  playersLive: number | null;
};

export type StrikeSonucu = {
  strikeId: string;
  /** `SETTLED` ya da `VOID`. */
  status: string;
  side: string;
  entryPrice: number;
  exitPrice: number | null;
  pnlNet: number | null;
  pnlPct: number | null;
  won: boolean | null;
  gold: number;
  gross: number | null;
  costs: StrikeMaliyet | null;
  movePct: number | null;
  breakEvenMovePct: number | null;
  field: StrikeAlan | null;
};

export const sonuclandi = (s: StrikeSonucu): boolean => s.status === 'SETTLED' && s.pnlNet != null;

export type StrikeCanli = {
  strikeId: string;
  side: string;
  endsAt: string;
  remainingMs: number;
  /** `false` = şu an taze fiyat yok; sayılar `null`, uydurulmaz. */
  live: boolean;
  price: number | null;
  pnlNet: number | null;
  pnlPct: number | null;
};

export type StrikeDurumu = { tur: 'acik'; canli: StrikeCanli } | { tur: 'bitti'; sonuc: StrikeSonucu };

export type CuzdanSaglayici = 'APPLE' | 'GOOGLE';
export type CuzdanDurumu = {
  connected: boolean;
  provider: string | null;
  connectedAt: string | null;
  deferCount: number;
  lastDeferredAt: string | null;
  account: { guest: boolean; linked: boolean };
  created?: boolean;
};

export type ArcadeHavuz = { up: number; down: number };
export type ArcadeTur = {
  id: string;
  market: string;
  openAt: string;
  lockAt: string;
  closeAt: string;
  roundMs: number;
  callLeadMs: number;
  entryGold: number;
  stakes: number[];
  defaultStake: number;
  pools: ArcadeHavuz;
  entries: number;
  live: boolean;
  myEntryId: string | null;
};
export type ArcadeGiris = { id: string; round: string; side: string; stake: number; lockAt: string; closeAt: string };
export type ArcadeDurum = {
  status: string;
  side: string;
  stake: number;
  lockAt: string;
  closeAt: string;
  remainingMs: number;
  live: boolean;
  lockPrice?: number | null;
  price?: number | null;
  finalPools?: ArcadeHavuz | null;
  multiple?: number | null;
  outcome?: string | null;
  winningSide?: string | null;
  payout?: number | null;
  profit?: number | null;
  jackpot?: boolean | null;
  closePrice?: number | null;
  streakDays?: number | null;
};
export const arcadeKilitli = (d: ArcadeDurum) => d.status === 'LOCKED';
export const arcadeBitti = (d: ArcadeDurum) => d.status === 'SETTLED' || d.status === 'VOID';

/** `GET /app-disclaimer` gövdesi (Server `DisclaimerPayload` + dil + politika). */
export type YasalUyari = {
  firstLaunch: { title: string; body: string; acceptLabel: string };
  tradingFooter: { text: string };
  priceTag: string;
  currencySymbol: string;
  currencyName: string;
  locale?: string;
  policyVersion?: number | null;
  policyLastUpdated?: string | null;
};
