import { apiClient } from '../../../../services/apiClient';
import { toAppError } from '../../../../utils/error';
import { IWallet } from '../../../../services/profile/profile.types';
import { SetStrategyModePayload } from '../types';

export const walletScreenService = {
  async setStrategyMode(payload: SetStrategyModePayload): Promise<IWallet> {
    const { data, error } = await apiClient.patch<IWallet>(
      '/wallets/strategy-mode',
      payload,
    );
    if (error) {
      throw toAppError(error);
    }
    return data;
  },
};
