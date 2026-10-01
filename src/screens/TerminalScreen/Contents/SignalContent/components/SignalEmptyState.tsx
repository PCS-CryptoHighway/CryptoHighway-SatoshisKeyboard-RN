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

type SignalEmptyStateProps = {
  loading: boolean;
};

const SignalEmptyState = ({ loading }: SignalEmptyStateProps) => {
  const { t } = useTranslation();
  const r = useRenk();

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator color={r('vurgu', K.cyan)} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: r('metin', K.white2) }]}>
        {t('signal.empty.title')}
      </Text>
      <Text style={[styles.description, { color: r('soluk', K.textMutedDark2) }]}>
        {t('signal.empty.description')}
      </Text>
    </View>
  );
};

export default React.memo(SignalEmptyState);

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(60),
    paddingHorizontal: horizontalScale(32),
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(16),
    textAlign: 'center',
    marginBottom: verticalScale(8),
  },
  description: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(14),
    textAlign: 'center',
    lineHeight: moderateScale(20),
  },
});
