/**
 * Backend item kodları - statik sabitler (GOLD · scroll · Photon okuyucuları).
 * LFA Classic kataloğu burada DEĞİL: Server'dan (`sk/lfa/klasikKatalog`, KARAR 106).
 */
export const ITEM_CODES = {
  // === GOLD ===
  GOLD: 'GOLD',

  // === LFA Game Items ===
  // KARAR 106 (Mimari 298 §3): 1.3'ten devralınan bu kodlar Server'da HİÇ yok. LFA Classic
  // kataloğu artık Server'dan (`sk/lfa/klasikKatalog`); eşleme ITM_104 → FIRE_MASTER ·
  // CPS_MASTER → APS_MASTER · MUGETSU_MASTER → OMEGATSU_MASTER. Silme Reader'da.
  /** @deprecated KARAR 106 (RN Blok 299): Server'da yok — hayalet kod; okuyucu 0, silme Reader. */
  SPEED_MASTER: 'ITM_101',
  /** @deprecated KARAR 106 (RN Blok 299): Server'da yok — hayalet kod; okuyucu 0, silme Reader. */
  FIRE_MASTER: 'ITM_102',
  /** @deprecated KARAR 106 (RN Blok 299): Server'da yok — hayalet kod; okuyucu 0, silme Reader. */
  ONEGETSU: 'ITM_103',
  /** @deprecated KARAR 106 (RN Blok 299): Server'da yok — hayalet kod; okuyucu 0, silme Reader. */
  FIRE: 'ITM_104',

  // === LFA Refinement Masters ===
  ULTIMATE_MASTER: 'ULTIMATE_MASTER',
  /** @deprecated KARAR 106 (RN Blok 299): Server'da yok — hayalet kod; okuyucu 0, silme Reader. */
  CPS_MASTER: 'CPS_MASTER',
  /** @deprecated KARAR 106 (RN Blok 299): Server'da yok — hayalet kod; okuyucu 0, silme Reader. */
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
// LFA ITEMS — 1.3'ün yerel kataloğu. KARAR 106 (RN Blok 299): okuyucu 0, silme Reader
// (yetim listesi `tools/nobet/klasik_katalog.py`). Katalog Server'dan: `sk/lfa/klasikKatalog`.
// ============================================================

/** @deprecated KARAR 106: yerel katalog tipi — okuyucu 0, silme Reader. */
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

/** @deprecated KARAR 106: 4 karttan 3'ü Server'da olmayan hayalet; katalog `sk/lfa/klasikKatalog` (Server). Okuyucu 0, silme Reader. */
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
// Yerel blueprint KOPYASI — Server formülü DEĞİL (5 + 2L ≠ Server L; Mimari 298 §3).
// KARAR 106: okuyucu 0; stat Server `GET /refinement/blueprints` + `utils/refinementUtils`.
// ============================================================

/** @deprecated KARAR 106: Server'ın okumadığı yerel formül kopyası — okuyucu 0, silme Reader. */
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
 * Bir LFA item'ının level'a göre istatistiklerini hesaplar (YEREL kopya ile).
 * @deprecated KARAR 106: yerel formül; okuyucu 0, silme Reader. Server stat'ı: `utils/refinementUtils.calculateItemStats`.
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
