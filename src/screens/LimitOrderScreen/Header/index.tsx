import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { useTranslation } from 'react-i18next';
import { Icon } from '../../../components/Icon';
import { COLORS } from '../../../theme/colors';
import { useAppNavigation } from '../../../hooks/useAppNavigation';

const Header = () => {
  const { t } = useTranslation();
  const { goBack } = useAppNavigation();
  return (
    <View style={styles.container}>
      <Pressable onPress={goBack}>
        <Icon name="arrow-left" height={20} width={20} color={COLORS.white} />
      </Pressable>
      <Text style={styles.title}>{t('limitOrder.title')}</Text>
    </View>
  );
};

export default Header;

const styles = StyleSheet.create({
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
    color: COLORS.white,
  },
});
