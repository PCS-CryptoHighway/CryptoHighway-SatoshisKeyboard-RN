import { API_URL } from '@env';
import { getIdToken } from '@react-native-firebase/auth';
import { useAuthStore } from '../../store/authStore';
import { ApiClient } from '../apiClient';
import { toAppError } from '../../utils/error';
import { createUILogger } from '../../utils/logger';

const logger = createUILogger('Service:AdReward');

/**
 * `GET /caravan/ad-reward/status` — sunucunun placement hükmü
 * (`Server/src/features/caravan/ad-reward/caravan.ad-reward.service.ts ›
 * AdPlacementStatus`). Kimlikli; cap, kalan hak ve abone-bastırma kişiye
 * özeldir. `ADS_ENABLED` kapalıyken BOŞ liste döner (fırlatmaz).
 *
 * iOS ikizi `RewardedAdManager.sunucuDurumu`. Sözleşme: *"cevap gelmezse
 * KART RENDER EDİLMEZ. Sayı uydurmak yasak, susmak serbest."*
 */
export type AdPlacementStatus = {
  code: string;
  /** Sunucu-tanımlı Gold ödülü (0 = yalnız oyun-içi etki). */
  rewardGold: number;
  dailyCap: number;
  usedToday: number;
  remainingToday: number;
  /** Abone-bastırma ŞU AN etkin (currency ödülü kesilir). */
  suppressed: boolean;
  /** İzlemenin bir karşılığı var mı — kart yalnız true iken çizilir. */
  available: boolean;
};

/** Mağaza rayında çizilen currency placement'ları (iOS `isShopRail` ikizi). */
export const MAGAZA_RAYI_PLACEMENTLARI: ReadonlySet<string> = new Set([
  'daily_wheel',
  'reward_double',
]);

const client = new ApiClient({
  baseURL: API_URL + '/caravan',
  getToken: async () => {
    const user = useAuthStore.getState().user;
    if (user) return await getIdToken(user);
  },
});

export const getAdPlacementStatuses = async (): Promise<AdPlacementStatus[]> => {
  try {
    const { data, error } = await client.get<AdPlacementStatus[]>('/ad-reward/status');
    if (error) throw error;
    return Array.isArray(data) ? data : [];
  } catch (error) {
    logger.error('getAdPlacementStatuses error', error);
    throw toAppError(error);
  }
};
