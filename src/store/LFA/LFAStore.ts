import { create } from 'zustand';
import { calcLFAItemStats, ITEM_CODES } from '../../constants/items';

// ============================================================
// TYPES
// ============================================================

/** Equipped item bilgisi (itemCode → level) */
export type EquippedItemMap = Record<string, number>;

interface LFAState {
  // Core stats
  combo: number;
  cps: number; // Fire'dan biriken auto-CPS (her tick combo'ya eklenir)
  cpc: number; // Combo Per Click (default 1, CPS_MASTER varsa sliding window)

  // Tracking
  clickCount: number; // Fire için mod-N kontrolü
  lastWindowCombo: number; // CPS_MASTER sliding window: önceki snapshot combo
  lastWindowTime: number; // CPS_MASTER sliding window: önceki snapshot zaman

  // Idle
  lastInteractionTime: number;
  maxIdleTime: number; // 100 saniye hard reset

  // Equipped items (itemCode → level)
  equippedItems: EquippedItemMap;

  // Misc
  accumulator: number; // CPS tick için kesir biriktirir
  isOnegetsuActive: boolean;

  // Actions
  setEquippedItems: (items: EquippedItemMap) => void;
  click: () => void;
  tick: (amountToAdd: number) => void;
  resetGame: () => void;
  claim: () => number; // combonun son değerini döner (final hesaplı)
}

// ============================================================
// CONSTANTS
// ============================================================

const IDLE_TIMEOUT_MS = 100_000; // 100 saniye hard reset
const CPC_WINDOW_MS = 10_000; // CPC her 10 saniyede bir yeniden hesaplanır

/**
 * Fire (ITM_104): her N click'te artacak CPS miktarı.
 */
const fireStats = (
  level: number,
): { cpsPerTrigger: number; triggerEveryNClicks: number } => {
  const stats = calcLFAItemStats(ITEM_CODES.FIRE, level);
  return {
    cpsPerTrigger: stats?.cpsPerTrigger ?? 1.0,
    triggerEveryNClicks: stats?.triggerEveryNClicks ?? 10,
  };
};

/**
 * CPS_MASTER: sliding window ile ölçülen CPC üst sınırı.
 */
const cpsMasterMaxLimit = (level: number): number => {
  const stats = calcLFAItemStats(ITEM_CODES.CPS_MASTER, level);
  return stats?.cpsMaxLimit ?? 5;
};

// ============================================================
// STORE
// ============================================================

export const useLFAStore = create<LFAState>()((set, get) => ({
  combo: 0,
  cps: 0,
  cpc: 1,
  clickCount: 0,
  lastWindowCombo: 0,
  lastWindowTime: Date.now(),
  lastInteractionTime: Date.now(),
  maxIdleTime: IDLE_TIMEOUT_MS,
  equippedItems: {},
  accumulator: 0,
  isOnegetsuActive: false,

  setEquippedItems: (items: EquippedItemMap) =>
    set({
      equippedItems: items,
      cps: 0,
      cpc: 1,
      clickCount: 0,
      combo: 0,
      accumulator: 0,
    }),

  resetGame: () =>
    set({
      combo: 0,
      cps: 0,
      cpc: 1,
      clickCount: 0,
      accumulator: 0,
      lastWindowCombo: 0,
      lastWindowTime: Date.now(),
      lastInteractionTime: Date.now(),
    }),

  click: () => {
    const state = get();
    const now = Date.now();

    // Hard idle reset
    if (now - state.lastInteractionTime > IDLE_TIMEOUT_MS) {
      get().resetGame();
      return;
    }

    const { equippedItems } = state;
    const newClickCount = state.clickCount + 1;

    // === 1. CPC Hesapla (CPS_MASTER varsa, 10s pencere dolunca) ===
    let newCpc = state.cpc; // Varsayılan: mevcut değeri koru
    let newLastWindowCombo = state.lastWindowCombo;
    let newLastWindowTime = state.lastWindowTime;

    const cpsMasterLevel = equippedItems[ITEM_CODES.CPS_MASTER];
    if (cpsMasterLevel !== undefined) {
      const timeDeltaSec = (now - state.lastWindowTime) / 1000;
      const windowElapsed = now - state.lastWindowTime;

      if (windowElapsed >= CPC_WINDOW_MS) {
        // 10 saniye doldu — yeni CPC hesapla ve pencereyi sıfırla
        if (timeDeltaSec > 0) {
          const comboDelta = state.combo - state.lastWindowCombo;
          const measuredRate = comboDelta / timeDeltaSec;
          const maxLimit = cpsMasterMaxLimit(cpsMasterLevel);
          newCpc = Math.max(1, Math.min(measuredRate, maxLimit));
        }
        newLastWindowCombo = state.combo;
        newLastWindowTime = now;
      }
      // Pencere dolmadıysa mevcut CPC korunur, snapshot güncellenmez
    } else {
      // CPS_MASTER yoksa CPC her zaman 1
      newCpc = 1;
    }

    // === 2. Combo artışı (CPC ile) ===
    const newCombo = state.combo + newCpc;

    // === 3. Fire trigger kontrolü ===
    let newCps = state.cps;
    const fireLevel = equippedItems[ITEM_CODES.FIRE];
    if (fireLevel !== undefined) {
      const { cpsPerTrigger, triggerEveryNClicks } = fireStats(fireLevel);
      if (newClickCount % triggerEveryNClicks === 0) {
        newCps += cpsPerTrigger;
      }
    }

    set({
      combo: newCombo,
      cpc: newCpc,
      cps: newCps,
      clickCount: newClickCount,
      lastWindowCombo: newLastWindowCombo,
      lastWindowTime: newLastWindowTime,
      lastInteractionTime: now,
    });
  },

  tick: (amountToAdd = 0) => {
    const state = get();
    const now = Date.now();

    // Hard idle reset
    if (now - state.lastInteractionTime > IDLE_TIMEOUT_MS) {
      if (state.combo > 0 || state.cps > 0) {
        get().resetGame();
      }
      return;
    }

    // === CPC Pencere Kontrolü (tıklama olmasa bile 10s bitince hesapla) ===
    const cpsMasterLevel = state.equippedItems[ITEM_CODES.CPS_MASTER];
    if (
      cpsMasterLevel !== undefined &&
      now - state.lastWindowTime >= CPC_WINDOW_MS
    ) {
      const timeDeltaSec = (now - state.lastWindowTime) / 1000;
      if (timeDeltaSec > 0) {
        const comboDelta = state.combo - state.lastWindowCombo;
        const measuredRate = comboDelta / timeDeltaSec;
        const maxLimit = cpsMasterMaxLimit(cpsMasterLevel);
        const newCpc = Math.max(1, Math.min(measuredRate, maxLimit));
        set({
          cpc: newCpc,
          lastWindowCombo: state.combo,
          lastWindowTime: now,
        });
      }
    }

    // CPS auto-tick: Fire'dan gelen CPS birikiyor
    if (amountToAdd > 0) {
      const total = state.accumulator + amountToAdd;
      const integerPart = Math.floor(total);
      if (integerPart > 0) {
        set({
          combo: state.combo + integerPart,
          accumulator: total - integerPart,
        });
      } else {
        set({ accumulator: total });
      }
    }
  },

  claim: () => {
    const state = get();
    if (state.combo === 0) return 0;

    // KARAR 66 (2026-10-07): sanal $ ödemesi HAM — tüketilen combo kadar.
    // ULTIMATE_MASTER statı (`usdMultiplier`) sanal $'ı çarpmaz; aynı yüzdeyle
    // GOLD bonusunu SUNUCU öder (günde en çok 1.000, KARAR 68). Eskiden burada
    // combo × usdMultiplier (lvl 10 = ×70) yollanıyordu; istemci hiçbir yolda
    // ödemeyi çarpmaz (nöbet: `tools/nobet/sanal_dolar.py` Y5).
    const finalCombo = state.combo;

    set({
      combo: 0,
      cps: 0,
      cpc: 1,
      clickCount: 0,
      accumulator: 0,
      lastWindowCombo: 0,
      lastWindowTime: Date.now(),
      lastInteractionTime: Date.now(),
      isOnegetsuActive: true,
    });

    setTimeout(() => set({ isOnegetsuActive: false }), 1000);

    return finalCombo;
  },
}));
