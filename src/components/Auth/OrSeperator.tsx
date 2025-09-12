import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { TYPOGRAPHY } from '../../theme/typography';
import { COLORS } from '../../theme/colors';
import React from 'react';
import { horizontalScale } from '../../utils/metrics';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
const OrSeperator = () => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  return (
    <View style={styles.divider}>
      <View style={styles.dividerLine} />
      <Text style={[styles.dividerText, { color: theme.colors.onBackground }]}>
        {t('common.or')}
      </Text>
      <View style={styles.dividerLine} />
    </View>
  );
};

export default React.memo(OrSeperator);

const styles = StyleSheet.create({
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(17),
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.surfaceDark,
  },
  dividerText: {
    ...TYPOGRAPHY.bodySmall,
    marginHorizontal: horizontalScale(16),
  },
});
