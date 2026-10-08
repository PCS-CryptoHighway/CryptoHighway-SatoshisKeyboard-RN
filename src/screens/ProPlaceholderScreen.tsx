// src/screens/ProPlaceholderScreen.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRenk } from '../sk/ekran/tema';
import { K } from '../sk/ekran/klasik';
import { useSelectedModuleConfig } from '../store/moduleStore';
import { moderateScale } from '../utils/metrics';
import { useTranslation } from 'react-i18next';

const ProPlaceholderScreen: React.FC = () => {
  const { t } = useTranslation();
  const r = useRenk();
  const moduleConfig = useSelectedModuleConfig();

  return (
    <View
      style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}
    >
      <Text style={[styles.title, { color: r('metin', K.white2) }]}>
        {moduleConfig.label}
      </Text>
      <Text style={[styles.subtitle, { color: r('metinYumusak', K.textMutedDark) }]}>
        {t('pro.placeholder.mode')}
      </Text>
      <Text style={[styles.description, { color: r('soluk', K.textMutedDark2) }]}>
        {t('common.comingSoon')}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: moderateScale(24),
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(32),
    marginBottom: moderateScale(8),
  },
  subtitle: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(18),
    marginBottom: moderateScale(16),
  },
  description: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(14),
    textAlign: 'center',
  },
});

export default ProPlaceholderScreen;
