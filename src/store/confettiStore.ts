import { create } from 'zustand';

interface ConfettiState {
  firing: boolean;
  fire: () => void;
  reset: () => void;
}

export const useConfettiStore = create<ConfettiState>(set => ({
  firing: false,
  fire: () => set({ firing: true }),
  reset: () => set({ firing: false }),
}));
