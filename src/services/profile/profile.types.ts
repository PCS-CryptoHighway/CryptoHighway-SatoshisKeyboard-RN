export interface IRole {
  id: string;
  name: string;
  status: string;
}

export interface IUserRole {
  id: string;
  roleId: string;
  role: IRole;
  assignedAt: string;
}

export interface IProfile {
  id: string;
  name: string;
  username: string;
  email: string;
  avatarUrl: string;
  createdAt: string;
  isVerified: boolean;
  roles?: string[];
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
  goldBalance: string;
  usdReserved: string;
  goldReserved: string;
  btcBalance: string;
  pnl: WalletPnl;
}

export interface WalletPnl {
  total: {
    amount: string;
    percentage: number;
  };
  usd: {
    amount: string;
    percentage: number;
  };
  gold: {
    amount: string;
    percentage: number;
  };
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

export type HandleStoreItemBidPayload = {
  bidId: string;
  action: 'accept' | 'reject';
};
