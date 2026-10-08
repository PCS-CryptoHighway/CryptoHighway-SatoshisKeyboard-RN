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

// ============================================================
// LFA ITEMS — Statik tanım (frontend her itemi önceden bilir)
// ============================================================

export interface LFAItemDefinition {
  itemCode: string;
  name: string;
  description: string;
  imageUrl: string;
  themeColor: string;
  /** Her iteme özel stat etiketi (UI'da gösterilir) */
  statLabel: string;
}

export const LFA_ITEMS: LFAItemDefinition[] = [
  {
    itemCode: ITEM_CODES.FIRE,
    name: 'Fire',
    description: 'Her 10 tıklamada otomatik CPS kazandırır.',
    imageUrl:
      'https://firebasestorage.googleapis.com/v0/b/cyriptohighway.firebasestorage.app/o/items%2Fonegetsu.png?alt=media',
    themeColor: '#FF4500',
    statLabel: 'CPS per trigger',
  },
  {
    itemCode: ITEM_CODES.ULTIMATE_MASTER,
    name: 'Ultimate Master',
    // KARAR 66/68: sanal $ çarpılmaz; aynı yüzdeyle Gold bonusu, günde en çok 1.000.
    description: "Claim'de sanal $ aynen; üstüne aynı yüzdeyle Gold bonusu (günde en çok 1.000 Gold).",
    imageUrl:
      'https://firebasestorage.googleapis.com/v0/b/cyriptohighway.firebasestorage.app/o/items%2Fultimate_master.png?alt=media',
    themeColor: '#FFD700',
    statLabel: 'Gold Bonus',
  },
  {
    itemCode: ITEM_CODES.CPS_MASTER,
    name: 'CPS Master',
    description: "Tıklama hızını ölçüp CPC'yi (tıklama başına combo) artırır.",
    imageUrl:
      'https://firebasestorage.googleapis.com/v0/b/cyriptohighway.firebasestorage.app/o/items%2Fcps_master.png?alt=media',
    themeColor: '#00BFFF',
    statLabel: 'Max CPC Limit',
  },
  {
    itemCode: ITEM_CODES.MUGETSU_MASTER,
    name: 'Karanlık Usta',
    description: '3.7 saniyelik pencerede tüm tıklamalarını çarpar.',
    imageUrl:
      'https://firebasestorage.googleapis.com/v0/b/cyriptohighway.firebasestorage.app/o/items%2Fmugetsu_master.png?alt=media',
    themeColor: '#000000',
    statLabel: 'Tap Multiplier',
  },
];

// ============================================================
// Blueprint hesaplama (backend formülü ile birebir aynı)
// ============================================================

const BLUEPRINTS: Record<
  string,
  {
    baseStats: Record<string, number>;
    standardScaling: number;
    paragonScaling: number;
  }
> = {
  ITM_104: {
    baseStats: { cpsPerTrigger: 1.0, triggerEveryNClicks: 10 },
    standardScaling: 0.5,
    paragonScaling: 0.2,
  },
  ULTIMATE_MASTER: {
    // Kod adı `usdMultiplier` KALIR (göç yok); değeri Gold bonusu YÜZDESİdir (KARAR 66).
    baseStats: { usdMultiplier: 20.0 },
    standardScaling: 5.0,
    paragonScaling: 1.0,
  },
  CPS_MASTER: {
    baseStats: { cpsMaxLimit: 5 },
    standardScaling: 2.0,
    paragonScaling: 1.0,
  },
  MUGETSU_MASTER: {
    baseStats: { mugetsuMultiplier: 2.0 },
    standardScaling: 0.8,
    paragonScaling: 0.5,
  },
};

/**
 * Bir LFA item'ının level'a göre istatistiklerini hesaplar.
 * Backend'deki calculateItemStats ile aynı formülü kullanır.
 */
export const calcLFAItemStats = (
  itemCode: string,
  level: number,
): Record<string, number> | null => {
  const bp = BLUEPRINTS[itemCode];
  if (!bp) return null;

  const stdLevels = Math.min(level, 10);
  const paragonLevels = Math.max(0, level - 10);
  const stats: Record<string, number> = {};

  for (const [stat, base] of Object.entries(bp.baseStats)) {
    if (stat === 'triggerEveryNClicks') {
      stats[stat] = base;
      continue;
    }
    stats[stat] = Number(
      (
        base +
        stdLevels * bp.standardScaling +
        paragonLevels * bp.paragonScaling
      ).toFixed(4),
    );
  }

  return stats;
};
