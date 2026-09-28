import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { getUserActiveSubscription } from '../../services/subscription/subscription.service';
import type { UserSubscription } from '../../services/subscription/subscription.types';
import { createUILogger } from '../../utils/logger';

const logger = createUILogger('Hook:SubscriptionCheck');

/**
 * Abonelik kontrolü yapar ve gerekirse abonelik sheet'ini açar.
 * Metinler i18n (eski sürüm EN'de de Türkçe basıyordu — rol kuralı).
 */
export const useSubscriptionCheck = () => {
  const { t } = useTranslation();
  const [hasSubscription, setHasSubscription] = useState<boolean | null>(null);
  const [subscription, setSubscription] = useState<UserSubscription | null>(null);
  const [loading, setLoading] = useState(true);

  const checkSubscription = async () => {
    try {
      setLoading(true);
      const activeSubscription = await getUserActiveSubscription();
      setHasSubscription(!!activeSubscription);
      setSubscription(activeSubscription);
      return !!activeSubscription;
    } catch (error) {
      logger.error('checkSubscription error', error);
      setHasSubscription(false);
      return false;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkSubscription();
  }, []);

  const requirePremium = async (
    featureName: string,
    onSuccess?: () => void,
  ): Promise<boolean> => {
    const hasActiveSub = await checkSubscription();

    if (!hasActiveSub) {
      Alert.alert(
        t('iap.subs.premiumRequired.title'),
        t('iap.subs.premiumRequired.body', { feature: featureName }),
        [
          { text: t('iap.subs.premiumRequired.cancel'), style: 'cancel' },
          {
            text: t('iap.subs.premiumRequired.confirm'),
            onPress: () => {
              const { openSubscriptionSheet } = require('../../components/Sheet/SubscriptionBody');
              openSubscriptionSheet();
            },
          },
        ],
      );
      return false;
    }

    if (onSuccess) {
      onSuccess();
    }
    return true;
  };

  return {
    hasSubscription,
    subscription,
    loading,
    checkSubscription,
    requirePremium,
  };
};
