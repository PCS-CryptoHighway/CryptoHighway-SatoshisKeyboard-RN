import React, { memo } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';
import { moderateScale, verticalScale } from '../../../../../utils/metrics';
import { ekranStili, useRenk } from '../../../../../sk/ekran/tema';
import { K } from '../../../../../sk/ekran/klasik';

type SignalProEmptyStateProps = {
  loading: boolean;
};

const SignalProEmptyState = ({ loading }: SignalProEmptyStateProps) => {
  const r = useRenk();
  const styles = useStyles();
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator size="small" color={r('solukIkincil', K.white40)} />
      ) : (
        <Text style={styles.text}>{t('signal.empty.title')}</Text>
      )}
    </View>
  );
};

export default memo(SignalProEmptyState);

const useStyles = ekranStili(r => ({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: verticalScale(48),
  },
  text: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    color: r('solukIkincil', K.white40),
  },
}));
