import { Text, View } from 'react-native';
import AppContainer from '../../components/AppContainer';
import Logo from '../../components/Logo';
import { horizontalScale } from '../../utils/metrics';
import styles from './styles';
import React from 'react';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { useTranslation } from 'react-i18next';
import Button from '../../components/Button';
import { FooterAgreement } from '../../components/Auth/FooterAgreement';
import SocialSection from '../../components/Auth/SocialSection';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthParamList } from '../../navigations/types';
import OrSeperator from '../../components/Auth/OrSeperator';

type NavigationProps = NativeStackScreenProps<AuthParamList, 'Welcome'>;

const WelcomeScreen: React.FC<NavigationProps> = ({ navigation }) => {
  const { theme } = useTheme();
  const { t } = useTranslation(undefined, { keyPrefix: 'welcome' });
  return (
    <AppContainer>
      <View style={styles.container}>
        <Logo size={horizontalScale(100)} style={styles.logo} />
        <Text style={[styles.title, { color: theme.colors.onBackground }]}>
          {t('title')}
        </Text>
        <View style={styles.buttonContainer}>
          <Button
            label={t('button.signin')}
            onPress={() => {
              navigation.navigate('SignIn', { transition: 'slide_from_right' });
            }}
            color={[theme.colors.surface, theme.colors.onSurface]}
          />
          <Button
            label={t('button.signup')}
            onPress={() => {
              navigation.navigate('SignUp', { transition: 'slide_from_right' });
            }}
            color={[theme.colors.surface, theme.colors.onSurface]}
          />
        </View>
        <OrSeperator />
        <SocialSection />
      </View>
      <FooterAgreement onPressPolicy={() => {}} onPressTerms={() => {}} />
    </AppContainer>
  );
};

export default React.memo(WelcomeScreen);
