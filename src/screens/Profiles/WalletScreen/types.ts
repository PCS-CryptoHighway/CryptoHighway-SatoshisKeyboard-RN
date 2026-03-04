import type {
  IWallet,
  WalletMode,
  DistributionType,
  WalletPool,
} from '../../../services/profile/profile.types';

export type WalletScreenModel = IWallet;

export interface SetWalletModePayload {
  mode: WalletMode;
  distributionType?: DistributionType;
}

export interface WalletDistributionInput {
  pool: WalletPool;
  percentage: number;
}

export interface SetWalletDistributionPayload {
  distributions: WalletDistributionInput[];
}

export interface WalletDistributionResponse {
  distributions: WalletDistributionInput[];
}

export type DistributionDraft = Record<WalletPool, number>;
