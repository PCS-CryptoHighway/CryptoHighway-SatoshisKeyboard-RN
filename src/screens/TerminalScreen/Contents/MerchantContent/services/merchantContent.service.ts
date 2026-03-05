import { ITradePair } from '../../../../../services/marketplace/marketplace.types';

export const pickDefaultTradePair = (
  pairs: ITradePair[] | undefined,
): ITradePair | null => {
  if (!pairs || pairs.length === 0) return null;

  const usdPair = pairs.find(pair => pair.quoteAsset === 'USD');
  return usdPair ?? pairs[0] ?? null;
};
