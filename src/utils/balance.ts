import { IWallet, WalletPool } from '../services/profile/profile.types';

export const getActiveDisplayBalance = (
  wallet: IWallet | null | undefined,
  targetPool?: WalletPool,
): string => {
  if (!wallet) return '0';

  // If no target pool is provided, return total usdBalance
  if (!targetPool) {
    return wallet.usdBalance ?? '0';
  }

  if (wallet.mode === 'CROSS') {
    const mainPool = wallet.poolBalances?.find(p => p.pool === 'MAIN');
    return mainPool?.usdBalance ?? '0';
  }

  if (wallet.mode === 'ISOLATED') {
    const pool = wallet.poolBalances?.find(p => p.pool === targetPool);
    return pool?.usdBalance ?? '0';
  }

  return '0';
};
