import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useRenk } from '../../../../../sk/ekran/tema';
import { K } from '../../../../../sk/ekran/klasik';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../../utils/metrics';

type MerchantProEmptyStateProps = {
  loading: boolean;
  hasQuery: boolean;
};

const MerchantProEmptyState = ({
  loading,
  hasQuery,
}: MerchantProEmptyStateProps) => {
  const { t } = useTranslation();
  const r = useRenk();

  if (loading) {
    return (
      <View style={styles.emptyContainer}>
        <ActivityIndicator color={r('vurgu', K.cyan)} />
      </View>
    );
  }

  return (
    <View style={styles.emptyContainer}>
      <Text style={[styles.emptyTitle, { color: r('metin', K.white2) }]}>
        {hasQuery
          ? t('marketplace.empty.search.title', 'No Results Found')
          : t('marketplace.empty.title', 'No Trading Pairs')}
      </Text>
      <Text style={[styles.emptySubtitle, { color: r('metinYumusak', K.textMutedDark) }]}>
        {hasQuery
          ? t(
              'marketplace.empty.search.subtitle',
              'Try searching for a different pair.',
            )
          : t('marketplace.empty.subtitle', 'No trading pairs available yet.')}
      </Text>
    </View>
  );
};

export default React.memo(MerchantProEmptyState);

const styles = StyleSheet.create({
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: verticalScale(60),
    paddingHorizontal: horizontalScale(20),
  },
  emptyTitle: {
    fontSize: moderateScale(18),
    fontFamily: 'Inter-Bold',
    textAlign: 'center',
    marginBottom: verticalScale(8),
  },
  emptySubtitle: {
    fontSize: moderateScale(14),
    fontFamily: 'Inter-Regular',
    textAlign: 'center',
    lineHeight: verticalScale(20),
  },
});
