import { ItemMetadata } from '../../store/LFA/types';

export interface IUserItem {
  id: string;
  itemId: string;
  quantity: number;
  availableQuantity: number;
  name: string;
  description: string;
  imageUrl: string;
  createdAt: string;
}

export interface ILFAGameItem {
  id: string;
  itemCode: string;
  name: string;
  description?: string;
  imageUrl?: string;
  metadata: ItemMetadata;
  equippedSlot: number | null;
}

export interface EquipItemPayload {
  userItemId: string;
  gameSlug: string;
  slot: number;
}
