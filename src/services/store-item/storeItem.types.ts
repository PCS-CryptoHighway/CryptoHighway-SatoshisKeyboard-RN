export interface IStoreItem {
  id: string;
  name: string;
  sellerId: string;
  description: string;
  currency: string;
  price: string;
  imageUrl: string;
  itemId: string;
  quantity?: number;
  createdAt: string;
}

export type BidStoreItemPayload = {
  bid: string;
  note?: string;
};

export type AddStoreItemPayload = {
  userItemId: string;
  price: string;
  quantity: number;
  note?: string;
};
