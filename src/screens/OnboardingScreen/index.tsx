import { Text, View } from 'react-native';
import AppContainer from '../../components/AppContainer';
import Logo from '../../components/Logo';
import { horizontalScale } from '../../utils/metrics';
import styles from './styles';
import { useTranslation } from 'react-i18next';
import GradientButton from '../../components/GradientButton';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthParamList } from '../../navigations/types';
import React, { useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type NavigationProps = NativeStackScreenProps<AuthParamList, 'Onboarding'>;

const OnboardingScreen: React.FC<NavigationProps> = ({ navigation }) => {
  const { t, i18n } = useTranslation(undefined, { keyPrefix: 'onboarding' });
  const { theme } = useTheme();

  // İlk açılışta daha önce görüldüyse doğrudan Welcome'a yönlendir
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const seen = await AsyncStorage.getItem('onboarding.seen');
        if (mounted && seen === '1') {
          navigation.replace('Welcome', { transition: 'slide_from_right' });
        }
      } catch {
        // sessiz geç
      }
    })();
    return () => {
      mounted = false;
    };
  }, [navigation]);

  const handleContinue = useCallback(async () => {
    try {
      await AsyncStorage.setItem('onboarding.seen', '1');
      // mevcut locale'i sakla (i18n initialize ile aynı anahtarı kullan)
      await AsyncStorage.setItem('app.lang', i18n.language);
    } catch {
      // storage hatası olsa da akışı engelleme
    }
    navigation.replace('Welcome', { transition: 'slide_from_right' });
  }, [i18n.language, navigation]);

  return (
    <AppContainer>
      <View style={styles.container}>
        <Logo size={horizontalScale(250)} style={styles.logo} />
        <View style={styles.titleContainer}>
          <Text style={[styles.title, { color: theme.colors.onBackground }]}>
            {t('title')}
          </Text>
          <Text style={[styles.title, { color: theme.colors.primary }]}>
            {t('highlightedTitle')}
          </Text>
        </View>
        <View style={styles.subtitleContainer}>
          <Text style={[styles.subtitle, { color: theme.colors.onBackground }]}>
            {t('subtitle')}
          </Text>
          <Text style={[styles.subtitle, { color: theme.colors.onBackground }]}>
            {t('subtitle2')}
          </Text>
        </View>
        <GradientButton label={t('button')} onPress={handleContinue} />
      </View>
    </AppContainer>
  );
};

export default React.memo(OnboardingScreen);
