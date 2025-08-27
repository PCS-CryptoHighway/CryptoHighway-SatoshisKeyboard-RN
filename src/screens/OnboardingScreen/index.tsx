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
import React from 'react';

type NavigationProps = NativeStackScreenProps<AuthParamList, 'Onboarding'>;

const OnboardingScreen: React.FC<NavigationProps> = ({ navigation }) => {
  const { t } = useTranslation(undefined, { keyPrefix: 'onboarding' });
  const { theme } = useTheme();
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
        <GradientButton
          label={t('button')}
          onPress={() => {
            navigation.replace('Welcome', { transition: 'slide_from_right' });
          }}
        />
      </View>
    </AppContainer>
  );
};

export default React.memo(OnboardingScreen);
