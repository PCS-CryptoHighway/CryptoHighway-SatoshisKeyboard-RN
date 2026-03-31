import { IWallet, WalletPool } from '../services/profile/profile.types';

/**
 * Returns the display balance for a given pool.
 * When strategyMode is BARBELL and targetPool is MARKET,
 * caps the available balance at 10% of total wallet usdBalance.
 */
export const getActiveDisplayBalance = (
  wallet: IWallet | null | undefined,
  targetPool?: WalletPool,
): string => {
  if (!wallet) return '0';

  // If no target pool is provided, return total usdBalance
  if (!targetPool) {
    return wallet.usdBalance ?? '0';
  }

  let rawBalance = '0';

  if (wallet.mode === 'CROSS') {
    const mainPool = wallet.poolBalances?.find(p => p.pool === 'MAIN');
    rawBalance = mainPool?.usdBalance ?? '0';
  } else if (wallet.mode === 'ISOLATED') {
    const pool = wallet.poolBalances?.find(p => p.pool === targetPool);
    rawBalance = pool?.usdBalance ?? '0';
  }

  // Barbell Strategy: cap MARKET pool at 10% of total balance
  if (targetPool === 'MARKET' && wallet.strategyMode === 'BARBELL') {
    const totalUsd = parseFloat(wallet.usdBalance ?? '0');
    const poolUsd = parseFloat(rawBalance);
    const maxBarbell = Math.floor(totalUsd * 0.1);
    const capped = Math.min(poolUsd, maxBarbell);
    return Math.max(0, capped).toString();
  }

  return rawBalance;
};
