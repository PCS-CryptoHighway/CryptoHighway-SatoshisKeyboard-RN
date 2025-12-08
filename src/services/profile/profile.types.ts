export interface IProfile {
  id: string;
  name: string;
  username: string;
  email: string;
  avatarUrl: string;
  isVerified: false;
}

export interface ICreateProfile {
  username: string;
  platform: string;
  avatarUrl?: string;
}

export interface IWallet {
  id: string;
  userId: string;
  usdBalance: string;
  goldBalance?: string;
  projectedUsd?: string;
  solanaPublicKey: string | null;
  solanaProvider: string | null;
  solanaLinkStatus: string;
  solanaLinkedAt: string | null;
  solanaRevokedAt: string | null;
  solanaRevokeReason: string | null;
}
