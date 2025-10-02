import { create } from 'zustand';
import { IStoreItem } from '../services/store-item/storeItem.types';

type PopupStoreState = {
  item: IStoreItem | null;
  setItem: (item: IStoreItem | null) => void;
};

export const usePopupStore = create<PopupStoreState>(set => ({
  item: null,
  setItem: (item: IStoreItem | null) => set({ item }),
}));
