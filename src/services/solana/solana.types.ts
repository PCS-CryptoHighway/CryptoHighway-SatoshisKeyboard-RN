export interface CreateSolanaWalletChallengeRequest {
  publicKey: string;
}

export interface CreateSolanaWalletChallengeResponse {
  challengeId: string;
  expiresAt: string;
  message: string;
}

export interface LinkSolanaWalletRequest {
  challengeId: string;
  publicKey: string;
  signature: string;
  provider?: string;
}

export interface LinkSolanaWalletResponse {
  linked: boolean;
  wallet: {
    solanaPublicKey: string;
    solanaProvider: string | null;
    solanaLinkStatus: string;
    solanaLinkedAt: string | null;
  };
}
