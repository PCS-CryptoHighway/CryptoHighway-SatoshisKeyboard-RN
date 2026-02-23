import { Dimensions } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const BASKET_WIDTH = Math.min(SCREEN_WIDTH - 32, 340);
export const BASKET_HEIGHT = 460;
export const WALL_THICKNESS = 12;

/** X coordinate where the basket interior starts (centered on screen) */
export const BASKET_LEFT = (SCREEN_WIDTH - BASKET_WIDTH) / 2;

export const GAME_CONFIG = {
  GRAVITY_Y: 2.8,
  COIN_RESTITUTION: 0.25,   // bounciness
  COIN_FRICTION: 0.6,
  COIN_FRICTION_AIR: 0.012,
  PHYSICS_STEP_MS: 16.67,   // ~60fps
  DROP_COOLDOWN_MS: 600,    // min time between drops
  GAME_OVER_THRESHOLD_PX: 20, // px above basket rim that triggers game over
  MERGE_DELAY_MS: 50,       // short delay before merge to avoid physics glitches
} as const;
