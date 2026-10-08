// src/store/moduleStore.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import i18n from '../localization/i18n';

export type ModuleId =
  | 'Terminal'
  | 'Market'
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
  Signal: {
    id: 'Signal',
    label: 'Signal',
    state: 'active',
  },
  CryptoHighway: {
    id: 'CryptoHighway',
    label: 'CryptoHighway',
    state: 'locked',
    // Okunduğu an uygulamanın dilinde (dil değişince yeniden okunur).
    get lockMessage() {
      return i18n.t('lockScreen.modules.cryptoHighway');
    },
  },
  FightArena: {
    id: 'FightArena',
    label: 'FightArena',
    state: 'locked',
    // Okunduğu an uygulamanın dilinde (dil değişince yeniden okunur).
    get lockMessage() {
      return i18n.t('lockScreen.modules.fightArena');
    },
  },
  NFTs: {
    id: 'NFTs',
    label: 'NFTs',
    state: 'locked',
    // Okunduğu an uygulamanın dilinde (dil değişince yeniden okunur).
    get lockMessage() {
      return i18n.t('lockScreen.modules.nfts');
    },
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
