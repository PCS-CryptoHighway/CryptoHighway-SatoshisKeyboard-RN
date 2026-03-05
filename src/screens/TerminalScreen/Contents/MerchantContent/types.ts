import { ITradePair } from '../../../../services/marketplace/marketplace.types';

export type MerchantContentState = {
  selectedPair: ITradePair | null;
  isBootstrapped: boolean;
};
