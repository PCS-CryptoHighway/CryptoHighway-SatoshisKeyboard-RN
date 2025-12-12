export type EffectType = 'INCREASE_CPS' | 'INSTANT_COMBO' | 'FLASH_UI';
export type ConditionType = 'MODULO_CLICK' | 'TIME_PASSED';

export interface GameEffect {
  type: EffectType;
  value?: number;
  color?: string;
  duration?: number;
}

export interface GameTrigger {
  conditionType: ConditionType;
  conditionValue: number;
  effects: GameEffect[];
}

export interface ItemMetadata {
  baseCps?: number;
  triggers?: GameTrigger[];
}

export interface GameItem {
  itemCode: string;
  name: string;
  metadata: ItemMetadata;
}
