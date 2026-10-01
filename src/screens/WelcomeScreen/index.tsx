import { Text, View } from 'react-native';
import AppContainer from '../../components/AppContainer';
import Logo from '../../components/Logo';
import { horizontalScale } from '../../utils/metrics';
import styles from './styles';
import React from 'react';
import { useRenk } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';
import { useTranslation } from 'react-i18next';
import Button from '../../components/Button';
import { FooterAgreement } from '../../components/Auth/FooterAgreement';
import SocialSection from '../../components/Auth/SocialSection';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthParamList } from '../../navigations/types';
import OrSeperator from '../../components/Auth/OrSeperator';

type NavigationProps = NativeStackScreenProps<AuthParamList, 'Welcome'>;

const WelcomeScreen: React.FC<NavigationProps> = ({ navigation }) => {
  const r = useRenk();
  const { t } = useTranslation(undefined, { keyPrefix: 'welcome' });

  return (
    <AppContainer>
      <View style={styles.container}>
        <Logo size={horizontalScale(100)} style={styles.logo} />
        <Text style={[styles.title, { color: r('metin', K.white2) }]}>
          {t('title')}
        </Text>
        <View style={styles.buttonContainer}>
          <Button
            label={t('button.signin')}
            onPress={() => {
              navigation.navigate('SignIn', { transition: 'slide_from_right' });
            }}
            color={[r('vurgu', K.surfaceDark), r('vurguUstu', K.white)]}
          />
          <Button
            label={t('button.signup')}
            onPress={() => {
              navigation.navigate('Registration', { screen: 'RegEmail' });
            }}
            color={[r('vurgu', K.surfaceDark), r('vurguUstu', K.white)]}
          />
        </View>
        <OrSeperator />
        <SocialSection />
      </View>
      <FooterAgreement />
    </AppContainer>
  );
};

export default React.memo(WelcomeScreen);
