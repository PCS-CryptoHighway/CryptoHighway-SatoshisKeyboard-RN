import React, { memo } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { moderateScale, verticalScale } from '../../../../../utils/metrics';
import { COLORS } from '../../../../../theme/colors';

type SignalProEmptyStateProps = {
  loading: boolean;
};

const SignalProEmptyState = ({ loading }: SignalProEmptyStateProps) => {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator size="small" color={COLORS.white40} />
      ) : (
        <Text style={styles.text}>{t('signal.empty.title')}</Text>
      )}
    </View>
  );
};

export default memo(SignalProEmptyState);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: verticalScale(48),
  },
  text: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    color: COLORS.white40,
  },
});
