export interface RefinementResult {
  success: boolean;
  newLevel: number;
  consumedMaterials: string[];
  costPaid: {
    usdAmount: number;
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
  usdCost: number;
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
}
