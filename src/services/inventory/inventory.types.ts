import { ItemMetadata } from '../../store/LFA/types';

export interface IUserItem {
  id: string;
  itemId: string;
  itemCode?: string;
  quantity: number;
  availableQuantity: number;
  name: string;
  description: string;
  imageUrl: string;
  level?: number;
  consumable?: boolean;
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
  level: number;
}

export interface EquipItemPayload {
  userItemId: string;
  gameSlug: string;
  slot: number;
}
