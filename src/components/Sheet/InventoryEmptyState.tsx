import React from 'react';
import { Text, View, StyleSheet, Image } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { IMAGES } from '../../constants/images';

export const InventoryEmptyState: React.FC = () => {
  const { t } = useTranslation();
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <Image source={IMAGES.box} style={styles.boxImage} resizeMode="contain" />
      <Text style={[styles.title, { color: theme.colors.onBackground }]}>
        {t('inventory.empty.title')}
      </Text>
      <Text style={[styles.description, { color: theme.colors.text.muted }]}>
        {t('inventory.empty.description')}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    position: 'relative',
  },
  boxImage: {
    width: horizontalScale(172),
    height: verticalScale(172),
    marginTop: verticalScale(17),
    opacity: 0.3,
    position: 'absolute',
    zIndex: 0,
  },
  title: {
    fontSize: moderateScale(24),
    fontFamily: 'DMSans-SemiBold',
    textAlign: 'center',
    maxWidth: horizontalScale(200),
    zIndex: 1,
    marginTop: verticalScale(40),
  },
  description: {
    fontSize: moderateScale(12),
    fontFamily: 'DMSans-Regular',
    textAlign: 'center',
    marginTop: verticalScale(33),
    marginBottom: verticalScale(200),
    zIndex: 1,
  },
});
