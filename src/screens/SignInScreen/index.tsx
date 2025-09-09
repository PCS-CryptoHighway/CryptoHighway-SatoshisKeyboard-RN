import React from 'react';
import {
  ScrollView,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  View,
  Text,
} from 'react-native';
import AppContainer from '../../components/AppContainer';
import MainHeader from '../../components/MainHeader';
import { useTranslation } from 'react-i18next';
import SocialSection from '../../components/SocialSection';
import { horizontalScale } from '../../utils/metrics';
import styles from './styles';
import { LoginForm } from './LoginForm';
import AuthFooter from '../../components/AuthFooter';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import OrSeperator from '../../components/OrSeperator';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthParamList } from '../../navigations/types';

type SignInScreenNavProps = NativeStackScreenProps<AuthParamList, 'SignIn'>;

const SignInScreen: React.FC<SignInScreenNavProps> = ({ navigation }) => {
  const { t } = useTranslation(undefined, { keyPrefix: 'signin' });
  const { theme } = useTheme();
  console.log('Deneme');

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <AppContainer paddingHorizontal={horizontalScale(16)}>
          <MainHeader />
          <View style={styles.container}>
            <Text style={[styles.title, { color: theme.colors.onBackground }]}>
              {t('signin')}
            </Text>
            <LoginForm />
            <OrSeperator />
            <SocialSection />
          </View>
          <AuthFooter
            label={t('footer.prefix')}
            link={t('footer.link')}
            onPress={() => {
              navigation.replace('SignUp', { transition: 'slide_from_right' });
            }}
          />
        </AppContainer>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

export default SignInScreen;
