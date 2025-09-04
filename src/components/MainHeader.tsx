import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { TYPOGRAPHY } from '../theme/typography';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../utils/metrics';
import { IMAGES } from '../constants/images';
import { useTheme } from '../providers/ThemeProvider/ThemeProvider';
import { useTranslation } from 'react-i18next';

const MainHeader = () => {
  const { theme } = useTheme();
  const { t } = useTranslation(undefined, { keyPrefix: 'common' });
  return (
    <View style={styles.container}>
      <Image source={IMAGES.logo} style={styles.logo} />
      <Text style={[styles.text, { color: theme.colors.onBackground }]}>
        {t('appName')}
      </Text>
    </View>
  );
};

export default React.memo(MainHeader);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    height: verticalScale(60),
    width: '100%',
  },
  logo: {
    width: moderateScale(24),
    height: moderateScale(24),
    marginRight: horizontalScale(4),
  },
  text: {
    ...TYPOGRAPHY.subtitle,
  },
});
