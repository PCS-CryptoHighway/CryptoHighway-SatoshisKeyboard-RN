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

export type WalletPool = 'MAIN' | 'ACTIVITY' | 'TERMINAL' | 'MARKET';
export type WalletMode = 'CROSS' | 'ISOLATED';
export type DistributionType = 'MANUAL' | 'AUTOMATIC';
export type SolanaLinkStatus = 'NONE' | 'LINKED' | 'REVOKED';

export interface IWalletPoolBalance {
  id: string;
  walletId: string;
  pool: WalletPool;
  usdBalance: string;
  usdReserved: string;
  createdAt: string;
  updatedAt: string;
}

export interface IWalletDistribution {
  id: string;
  walletId: string;
  pool: WalletPool;
  percentage: number;
}

export type StrategyMode = 'BARBELL' | 'SIGNAL_FOLLOW';

export interface IWallet {
  id: string;
  userId: string;
  mode: WalletMode;
  distributionType: DistributionType;
  strategyMode: StrategyMode;
  // Computed totals (sum of all pools)
  usdBalance: string;
  usdReserved: string;
  /**
   * Oyuncunun şu an riske atabileceği tutar (sunucu `marketAvailableP1x`).
   * `null` = sunucu hesaplayamadı; `0` ile aynı değil.
   */
  marketAvailableUsd?: string | null;
  // Solana — sunucunun memory-core yanıtında YOK (bugün hiçbir ekran okumuyor);
  // uydurulmaz, gelmezse tanımsız kalır.
  solanaPublicKey?: string | null;
  solanaLinkStatus?: SolanaLinkStatus;
  // Pools
  poolBalances: IWalletPoolBalance[];
  distributions: IWalletDistribution[];
  // Timestamps
  createdAt: string;
  updatedAt: string;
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
