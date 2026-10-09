import type { AktifRozet, PasifDurumu } from '../../sk/lfa/rozetPasif';

export interface BadgeStatusResponse {
  setComplete: boolean;
  /** Server `badge.service.ts` `equippedItems.length` (iOS `BadgeStatus.equippedCount`). */
  equippedCount?: number;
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
