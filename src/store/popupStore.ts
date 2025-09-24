import { create } from 'zustand';
import { ItemCardView } from '../screens/SilkroadScreen/Merchant/ItemList';

type PopupStoreState = {
  item: ItemCardView | null;
  setItem: (item: ItemCardView | null) => void;
};

export const usePopupStore = create<PopupStoreState>(set => ({
  item: null,
  setItem: (item: ItemCardView | null) => set({ item }),
}));
