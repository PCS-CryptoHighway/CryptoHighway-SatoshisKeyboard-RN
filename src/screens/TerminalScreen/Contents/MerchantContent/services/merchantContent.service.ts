import { ITradePair } from '../../../../../services/marketplace/marketplace.types';
import { yumusakParaMi } from '../../../../../sk/para/yumusakPara';

export const pickDefaultTradePair = (
  pairs: ITradePair[] | undefined,
): ITradePair | null => {
  if (!pairs || pairs.length === 0) return null;

  const usdPair = pairs.find(pair => yumusakParaMi(pair.quoteAsset));
  return usdPair ?? pairs[0] ?? null;
};
