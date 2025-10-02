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
  pcsBalance: string;
  usdtBalance?: string;
  pixBalance?: string;
  solanaWalletAddress?: string;
}
