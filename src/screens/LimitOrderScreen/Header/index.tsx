import React from 'react';
import { View, Text, Pressable } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { useTranslation } from 'react-i18next';
import { Icon } from '../../../components/Icon';
import { ekranStili, useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { useDokunmaPayi } from '../../../hook/useDokunmaPayi';

const Header = () => {
  const { t } = useTranslation();
  const r = useRenk();
  const styles = useStyles();
  const { goBack } = useAppNavigation();
  const geriPayi = useDokunmaPayi(); // X94b: 20 dp ok → 44 dp alan
  return (
    <View style={styles.container}>
      <Pressable onPress={goBack} style={geriPayi.ustte} testID="limit-emir-geri" accessibilityRole="button" onLayout={geriPayi.onLayout} hitSlop={geriPayi.hitSlop}>
        <Icon
          name="arrow-left"
          height={20}
          width={20}
          color={r('metin', K.white)}
        />
      </Pressable>
      <Text style={styles.title}>{t('limitOrder.title')}</Text>
    </View>
  );
};

export default Header;

const useStyles = ekranStili(r => ({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(16),
    paddingHorizontal: horizontalScale(16),
    height: verticalScale(36),
  },
  title: {
    fontSize: moderateScale(20),
    fontFamily: 'Inter-Bold',
    color: r('metin', K.white),
  },
}));
