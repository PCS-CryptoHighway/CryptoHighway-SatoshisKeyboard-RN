import { create } from 'zustand';

type SidebarState = {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
};

export const useSidebarStore = create<SidebarState>(set => ({
  isOpen: false,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
  toggle: () => set(state => ({ isOpen: !state.isOpen })),
}));

// Imperative API for calling outside of React components
export const SidebarAPI = {
  open: () => useSidebarStore.getState().open(),
  close: () => useSidebarStore.getState().close(),
  toggle: () => useSidebarStore.getState().toggle(),
  isOpen: () => useSidebarStore.getState().isOpen,
};
