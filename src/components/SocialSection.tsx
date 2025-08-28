import { Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { IMAGES } from '../constants/images';
import React from 'react';
import { horizontalScale } from '../utils/metrics';
import SocialButton from './SocialButton';
import { useTheme } from '../providers/ThemeProvider/ThemeProvider';
import { useTranslation } from 'react-i18next';

type SocialSectionProps = {
  style?: StyleProp<ViewStyle>;
};
const SocialSection: React.FC<SocialSectionProps> = ({ style }) => {
  const { t } = useTranslation(undefined, { keyPrefix: 'common' });
  return (
    <View style={[styles.container, style]}>
      {Platform.OS === 'ios' && (
        <SocialButton
          icon={IMAGES.appleDark}
          onPress={() => {}}
          label={t('signInApple')}
        />
      )}
      <SocialButton
        icon={IMAGES.google}
        onPress={() => {}}
        label={t('signInGoogle')}
      />
    </View>
  );
};

export default React.memo(SocialSection);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: horizontalScale(27),
  },
});
