import type { AktifRozet, PasifDurumu } from '../../sk/lfa/rozetPasif';

export interface LFAClaimPayload {
  combo: number;
}

export interface LFASubmitPayload {
  score: number;
  mr: number;
}

export interface IUserLfaStats {
  periodType: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'ALL_TIME';
  best: {
    score: string;
    rank: string | null;
  } | null;
  last: {
    score: string;
    rank: string | null;
    isBest: boolean;
  } | null;
}

export interface BadgeStatusResponse {
  setComplete: boolean;
  setItems: Array<{ itemCode: string; equipped: boolean }>;
  /** KARAR 67: pasif statları + `passiveLevel` / `passiveState` (Server `ActiveBadgeView`). */
  activeBadge: AktifRozet | null;
}

/** `GET /v3/badges/:slot` (Server `BadgeSlotView`) — pasif seçici okur. */
export interface BadgeSlotResponse {
  slot: number;
  gameSlug: string;
  setComplete: boolean;
  paragon: number;
  frameLevel: number;
  equippedItems: Array<{ itemCode: string; level: number; name: string; imageUrl: string | null }>;
  /** KARAR 67: yalnız oyuncunun SAHİP OLDUĞU (quantity > 0), kuşanılı olmayan havuz eşyaları. */
  availablePassives: string[];
  selectedPassive: string | null;
  passives: Record<string, number> | null;
  passiveLevel: number | null;
  passiveState: PasifDurumu | null;
}
