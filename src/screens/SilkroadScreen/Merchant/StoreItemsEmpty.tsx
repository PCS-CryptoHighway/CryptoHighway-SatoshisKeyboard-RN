import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { moderateScale, verticalScale } from '../../../utils/metrics';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { useTranslation } from 'react-i18next';

export const StoreItemsEmpty: React.FC = () => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <Text style={[styles.subtitle, { color: theme.colors.text.muted }]}>
        {t('merchant.empty.title')}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: verticalScale(60),
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtitle: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(12),
    textAlign: 'center',
  },
});
