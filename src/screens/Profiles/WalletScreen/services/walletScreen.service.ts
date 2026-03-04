import { apiClient } from '../../../../services/apiClient';
import { toAppError } from '../../../../utils/error';
import { IWallet } from '../../../../services/profile/profile.types';
import {
  SetWalletDistributionPayload,
  SetWalletModePayload,
  WalletDistributionResponse,
} from '../types';

export const walletScreenService = {
  async setWalletMode(payload: SetWalletModePayload): Promise<IWallet> {
    const { data, error } = await apiClient.patch<IWallet>(
      '/wallets/mode',
      payload,
    );
    if (error) {
      throw toAppError(error);
    }
    return data;
  },

  async setDistribution(
    payload: SetWalletDistributionPayload,
  ): Promise<WalletDistributionResponse> {
    const { data, error } = await apiClient.put<WalletDistributionResponse>(
      '/wallets/distribution',
      payload,
    );
    if (error) {
      throw toAppError(error);
    }
    return data;
  },
};
