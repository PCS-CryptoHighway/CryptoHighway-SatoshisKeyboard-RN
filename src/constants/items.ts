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
  /** i18n anahtarları — gösterildiği yerde t(nameKey) ile okunur (modül yüklenirken çevrilmez) */
  nameKey: string;
  descriptionKey: string;
  imageUrl: string;
  themeColor: string;
  /** Her iteme özel stat etiketi (UI'da gösterilir) — i18n anahtarı */
  statLabelKey: string;
}

export const LFA_ITEMS: LFAItemDefinition[] = [
  {
    itemCode: ITEM_CODES.FIRE,
    nameKey: 'lfa.items.ITM_104.name',
    descriptionKey: 'lfa.items.ITM_104.description',
    imageUrl:
      'https://firebasestorage.googleapis.com/v0/b/cyriptohighway.firebasestorage.app/o/items%2Fonegetsu.png?alt=media',
    themeColor: '#FF4500',
    statLabelKey: 'lfa.items.ITM_104.statLabel',
  },
  {
    itemCode: ITEM_CODES.ULTIMATE_MASTER,
    nameKey: 'lfa.items.ULTIMATE_MASTER.name',
    // KARAR 66/68: sanal $ çarpılmaz; aynı yüzdeyle Gold bonusu, günde en çok 1.000.
    descriptionKey: 'lfa.items.ULTIMATE_MASTER.description',
    imageUrl:
      'https://firebasestorage.googleapis.com/v0/b/cyriptohighway.firebasestorage.app/o/items%2Fultimate_master.png?alt=media',
    themeColor: '#FFD700',
    statLabelKey: 'lfa.items.ULTIMATE_MASTER.statLabel',
  },
  {
    itemCode: ITEM_CODES.CPS_MASTER,
    // KARAR 105 (a/e) · Mimari 298 §3: RN Classic CPS_MASTER = Server APS_MASTER → ad «APS Master»;
    // eski CPS_MASTER ad anahtarı yetim (katalogda durur, silme Reader). Mekanik eşlemesi L4.
    nameKey: 'lfa.items.APS_MASTER.name',
    descriptionKey: 'lfa.items.CPS_MASTER.description',
    imageUrl:
      'https://firebasestorage.googleapis.com/v0/b/cyriptohighway.firebasestorage.app/o/items%2Fcps_master.png?alt=media',
    themeColor: '#00BFFF',
    statLabelKey: 'lfa.items.CPS_MASTER.statLabel',
  },
  {
    itemCode: ITEM_CODES.MUGETSU_MASTER,
    nameKey: 'lfa.items.MUGETSU_MASTER.name',
    descriptionKey: 'lfa.items.MUGETSU_MASTER.description',
    imageUrl:
      'https://firebasestorage.googleapis.com/v0/b/cyriptohighway.firebasestorage.app/o/items%2Fmugetsu_master.png?alt=media',
    themeColor: '#000000',
    statLabelKey: 'lfa.items.MUGETSU_MASTER.statLabel',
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
