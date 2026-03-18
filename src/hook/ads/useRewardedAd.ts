import { useEffect, useRef, useState, useCallback } from 'react';
import { Platform } from 'react-native';
import {
  RewardedAd,
  RewardedAdEventType,
  AdEventType,
  TestIds,
} from 'react-native-google-mobile-ads';
import { ANDROID_REWARDED_AD_UNIT_ID } from '@env';
import { createUILogger } from '../../utils/logger';

const logger = createUILogger('Hook:RewardedAd');

const adUnitId = __DEV__
  ? TestIds.REWARDED
  : Platform.select({
      android: ANDROID_REWARDED_AD_UNIT_ID,
      default: ANDROID_REWARDED_AD_UNIT_ID,
    }) ?? TestIds.REWARDED;

type UseRewardedAdOptions = {
  onRewarded: () => void;
  customData?: string; // AdMob SSV'de backend'e gönderilecek userId
};

export type RewardedAdStatus =
  | 'idle'
  | 'loading'
  | 'ready'
  | 'showing'
  | 'error';

export const useRewardedAd = ({
  onRewarded,
  customData,
}: UseRewardedAdOptions) => {
  const [status, setStatus] = useState<RewardedAdStatus>('idle');
  const adRef = useRef<RewardedAd | null>(null);
  const rewardedRef = useRef(false);

  const createAd = useCallback(() => {
    // Production'da customData (userId) olmadan reklam oluşturma — SSV callback çalışmaz
    if (!__DEV__ && !customData) {
      logger.info('Waiting for customData (userId) before creating ad');
      setStatus('idle');
      return () => {};
    }

    const ad = RewardedAd.createForAdRequest(adUnitId, {
      requestNonPersonalizedAdsOnly: false,
      // SSV seçenekleri: customData → backend'e gelen callback'te custom_data parametresi olarak gelir.
      // __DEV__ modunda SSV atlanır; Google dev sunucusuna erişemeyeceği için 401 alınır.
      serverSideVerificationOptions:
        !__DEV__ && customData ? { customData } : undefined,
    });

    adRef.current = ad;
    rewardedRef.current = false;
    setStatus('loading');

    const unsubscribeLoaded = ad.addAdEventListener(
      RewardedAdEventType.LOADED,
      () => {
        logger.info('Rewarded ad loaded');
        setStatus('ready');
      },
    );

    const unsubscribeEarned = ad.addAdEventListener(
      RewardedAdEventType.EARNED_REWARD,
      reward => {
        logger.info('Reward earned', reward);
        rewardedRef.current = true;
      },
    );

    const unsubscribeClosed = ad.addAdEventListener(AdEventType.CLOSED, () => {
      logger.info('Rewarded ad closed, rewarded:', rewardedRef.current);
      setStatus('idle');
      if (rewardedRef.current) {
        onRewarded();
      }
      // Pre-load next ad
      createAd();
    });

    const unsubscribeError = ad.addAdEventListener(AdEventType.ERROR, error => {
      logger.error('Rewarded ad error', error);
      setStatus('error');
    });

    ad.load();

    return () => {
      unsubscribeLoaded();
      unsubscribeEarned();
      unsubscribeClosed();
      unsubscribeError();
    };
  }, [onRewarded, customData]);

  useEffect(() => {
    const cleanup = createAd();
    return cleanup;
  }, [createAd]);

  const showAd = useCallback(() => {
    if (status !== 'ready' || !adRef.current) {
      logger.warn('Ad not ready, status:', status);
      return;
    }
    setStatus('showing');
    adRef.current.show();
  }, [status]);

  const isLoading = status === 'loading';
  const isReady = status === 'ready';
  const isShowing = status === 'showing';
  const hasError = status === 'error';

  return { status, isLoading, isReady, isShowing, hasError, showAd };
};
