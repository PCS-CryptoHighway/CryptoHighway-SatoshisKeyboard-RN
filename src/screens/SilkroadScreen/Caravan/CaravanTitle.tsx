import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text } from 'react-native';
import { TYPOGRAPHY } from '../../../theme/typography';
import GradientText from '../../../components/GradientText';

const CaravanTitle = () => {
  const { t } = useTranslation();
  return <GradientText style={styles.title}>{t('caravan.title')}</GradientText>;
};

export default React.memo(CaravanTitle);

const styles = StyleSheet.create({
  title: {
    ...TYPOGRAPHY.body,
    fontFamily: 'DMSans-SemiBold',
  },
});
