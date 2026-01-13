export type EffectType =
  | 'INCREASE_CPS'
  | 'INSTANT_COMBO'
  | 'FLASH_UI'
  | 'CPS_MULTIPLIER'
  | 'CPT_MULTIPLIER'
  | 'CRITICAL_HIT'
  | 'MOMENTUM_BONUS'; // Her N tap'te +X CPS

export type ConditionType = 'MODULO_CLICK' | 'TIME_PASSED';

export interface GameEffect {
  type: EffectType;
  value?: number;
  color?: string;
  duration?: number;
  // Critical hit için
  chance?: number; // 0-1 arası ihtimal
  multiplier?: number; // çarpan
  // Momentum bonus için
  threshold?: number; // her kaç tap'te bir
  bonus?: number; // ne kadar bonus
}

export interface GameTrigger {
  conditionType: ConditionType;
  conditionValue: number;
  effects: GameEffect[];
}

export interface ItemMetadata {
  baseCps?: number;
  triggers?: GameTrigger[];
  effects?: GameEffect[]; // Passive effects (always active when equipped)
  color?: string; // UI color for the item
}

export interface GameItem {
  itemCode: string;
  name: string;
  metadata: ItemMetadata;
}
