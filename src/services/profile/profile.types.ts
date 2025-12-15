export interface IProfile {
  id: string;
  name: string;
  username: string;
  email: string;
  avatarUrl: string;
  isVerified: false;
}

export interface ICreateProfile {
  name?: string;
  username: string;
  platform: string;
  avatarUrl?: string;
}

export interface IWallet {
  id: string;
  userId: string;
  usdBalance: string;
  goldBalance?: string;
  btcBalance?: string | null;
  solanaPublicKey: string | null;
  solanaProvider: string | null;
  solanaLinkStatus: string;
  solanaLinkedAt: string | null;
  solanaRevokedAt: string | null;
  solanaRevokeReason: string | null;
}

export interface ISalesHistory {
  id: string;
  sellerId: string;
  buyerId: string;
  storeItemId: string;
  storeItemName: string;
  storeItemDescription: string;
  storeItemImageUrl: string;
  storeItemPrice: string;
  storeItemSoldPrice?: string | null;
  storeItemCurrency: 'USD';
  storeItemQuantity: number;
  createdAt: Date;
}

export interface IPurchaseHistory {
  id: string;
  sellerId: string;
  buyerId: string;
  storeItemId: string;
  storeItemName: string;
  storeItemDescription: string;
  storeItemImageUrl: string;
  storeItemPrice: string;
  storeItemSoldPrice?: string | null;
  storeItemCurrency: 'USD';
  storeItemQuantity: number;
  createdAt: Date;
}

export interface IStoreBid {
  id: string;
  storeItemId: string;
  bid: string;
  currency: 'USD';
  storeItemQuantity: number;
  createdAt: Date;
  storeItemName: string;
  storeItemDescription: string;
  storeItemImageUrl: string;
  storeItemPrice: string;
  storeItemCurrency: 'USD';
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  note?: string;
}

export interface IStoreItemBid {
  id: string;
  storeItemId: string;
  bid: string;
  currency: 'USD';
  storeItemQuantity: number;
  createdAt: Date;
  storeItemName: string;
  storeItemDescription: string;
  storeItemImageUrl: string;
  storeItemPrice: string;
  storeItemCurrency: 'USD';
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  note?: string;
  bidderId: string;
  bidderUsername: string;
  bidderAvatarUrl: string;
}
