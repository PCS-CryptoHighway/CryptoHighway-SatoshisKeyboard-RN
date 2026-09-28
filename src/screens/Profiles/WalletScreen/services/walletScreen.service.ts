import { apiClient } from '../../../../services/apiClient';
import { toAppError } from '../../../../utils/error';
import { IWallet } from '../../../../services/profile/profile.types';
import {
  fromMemoryCoreSettings,
  toWireStrategyMode,
} from '../../../../services/profile/wallet.wire';
import { SetStrategyModePayload } from '../types';

// Sunucuda cüzdan = memory core: `/memory-cores/strategy-mode` (iOS ile
// aynı), mod adı `MISSION_FOLLOW` (RN'de `SIGNAL_FOLLOW`). Çeviri
// `wallet.wire.ts`te.
export const walletScreenService = {
  async setStrategyMode(payload: SetStrategyModePayload): Promise<IWallet> {
    const { data, error } = await apiClient.patch<Record<string, unknown>>(
      '/memory-cores/strategy-mode',
      { mode: toWireStrategyMode(payload.mode) },
    );
    if (error) {
      throw toAppError(error);
    }
    // Yalnız ayar alanları döner (bakiye yok); `useStrategyMode` bunu önceki
    // cüzdanın ÜSTÜNE yayar ve ardından cüzdanı yeniden çeker.
    return fromMemoryCoreSettings(data) as IWallet;
  },
};
