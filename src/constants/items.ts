/**
 * Tüm backend item kodları - statik sabitler.
 * Backend'de bir item eklendiğinde buraya da eklenmeli.
 */
export const ITEM_CODES = {
  // === GOLD ===
  GOLD: 'GOLD',

  // === LFA Game Items ===
  SPEED_MASTER: 'ITM_101',
  FIRE_MASTER: 'ITM_102',
  ONEGETSU: 'ITM_103',
  FIRE: 'ITM_104',

  // === LFA Refinement Masters ===
  ULTIMATE_MASTER: 'ULTIMATE_MASTER',
  CPS_MASTER: 'CPS_MASTER',
  MUGETSU_MASTER: 'MUGETSU_MASTER',

  // === Refinement Scrolls ===
  REFINEMENT_BOOST_SCROLL: 'REFINEMENT_BOOST_SCROLL',
  REFINEMENT_COPY_SCROLL: 'REFINEMENT_COPY_SCROLL',

  // === Photon (Crypto Battlefield) Power-Ups ===
  PUMP_IT: 'ITEM_PUMP_IT',
  TOKEN_BURN: 'ITEM_TOKEN_BURN',
  P2P_SWAP: 'ITEM_P2P_SWAP',
  DUST_SWEEP: 'ITEM_DUST_SWEEP',
} as const;

export type ItemCode = (typeof ITEM_CODES)[keyof typeof ITEM_CODES];
