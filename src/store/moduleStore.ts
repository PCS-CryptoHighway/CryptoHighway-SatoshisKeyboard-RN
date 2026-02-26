// src/store/moduleStore.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type ModuleId =
  | 'Terminal'
  | 'Market'
  | 'LFA'
  | 'Signal'
  | 'CryptoHighway'
  | 'FightArena'
  | 'NFTs';

export type ModuleState = 'active' | 'locked';

export interface ModuleConfig {
  id: ModuleId;
  label: string;
  state: ModuleState;
  lockMessage?: string;
}

export const MODULE_REGISTRY: Record<ModuleId, ModuleConfig> = {
  Terminal: {
    id: 'Terminal',
    label: 'Terminal',
    state: 'active',
  },
  Market: {
    id: 'Market',
    label: 'Market',
    state: 'active',
  },
  LFA: {
    id: 'LFA',
    label: 'LFA',
    state: 'locked',
    lockMessage:
      'Training grounds are under maintenance. Prepare your lasers for the upcoming challenges!',
  },
  Signal: {
    id: 'Signal',
    label: 'Signal',
    state: 'active',
  },
  CryptoHighway: {
    id: 'CryptoHighway',
    label: 'CryptoHighway',
    state: 'locked',
    lockMessage:
      "The roads are being paved! We're building a high-speed decentralized trading experience just for you. Get ready to ride the highway of the future.",
  },
  FightArena: {
    id: 'FightArena',
    label: 'FightArena',
    state: 'locked',
    lockMessage:
      'The arena is being prepared for glory! Sharpen your swords and ready your shields. The ultimate battleground for champions is under construction.',
  },
  NFTs: {
    id: 'NFTs',
    label: 'NFTs',
    state: 'locked',
    lockMessage:
      'The gallery is being curated. Collect unique digital assets and trade them in the upcoming marketplace.',
  },
};

// Helper to get all modules as array
export const getModuleList = (): ModuleConfig[] =>
  Object.values(MODULE_REGISTRY);

// Helper to get active modules only
export const getActiveModules = (): ModuleConfig[] =>
  getModuleList().filter(m => m.state === 'active');

// Helper to get locked modules only
export const getLockedModules = (): ModuleConfig[] =>
  getModuleList().filter(m => m.state === 'locked');

interface ModuleStoreState {
  selectedModule: ModuleId;
  setSelectedModule: (module: ModuleId) => void;
}

export const useModuleStore = create<ModuleStoreState>()(
  persist(
    set => ({
      selectedModule: 'Terminal',
      setSelectedModule: module => set({ selectedModule: module }),
    }),
    {
      name: 'module-storage',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

// Selector hooks for convenience
export const useSelectedModule = () =>
  useModuleStore(state => state.selectedModule);

export const useSelectedModuleConfig = () => {
  const selectedModule = useModuleStore(state => state.selectedModule);
  // Fallback to Terminal if persisted value is no longer a valid ModuleId
  return MODULE_REGISTRY[selectedModule] ?? MODULE_REGISTRY['Terminal'];
};
