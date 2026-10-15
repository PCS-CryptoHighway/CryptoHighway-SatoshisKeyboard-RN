export interface RefinementResult {
  success: boolean;
  newLevel: number;
  consumedMaterials: string[];
  costPaid: {
    /** P1X defteri (sunucu `costPaid.p1xAmount`; 100 P1X = $1). */
    usdAmount?: number;
    goldAmount: number;
  };
  message: string;
  isParagon: boolean;
  boostItemsUsed: number;
  effectiveChance: number;
}

export interface RefinementPreview {
  currentLevel: number;
  nextLevel: number;
  baseChance: number;
  /** P1X defteri (sunucu `p1xCost`; 100 P1X = $1); okunamazsa yok. */
  usdCost?: number;
  goldCost: number;
  requiresMaterial: boolean;
  isParagon: boolean;
}

export interface RefineItemPayload {
  userItemId: string;
  useCopyItem?: boolean;
  copyItemUserItemId?: string;
  boostItemCount?: number;
}

export interface ItemStatBlueprint {
  itemCode: string;
  baseStats: Record<string, number>;
  standardScaling: number;
  paragonScaling: number;
  translationKey?: string;
  /**
   * Server Blok 313 (add-only, KARAR 109): stat başına TABAN — sonuç bundan aşağı inmez
   * (motor `max(taban, seviye)` okuyorsa gösterim aynı sayı; OMEGATSU `omegatsuMultiplier` 1).
   */
  minStats?: Record<string, number>;
}
