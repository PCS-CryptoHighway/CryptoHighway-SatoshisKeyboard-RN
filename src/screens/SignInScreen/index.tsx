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
import SocialSection from '../../components/Auth/SocialSection';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import styles from './styles';
import { LoginForm } from './LoginForm';
import AuthFooter from '../../components/Auth/AuthFooter';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import OrSeperator from '../../components/Auth/OrSeperator';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthParamList } from '../../navigations/types';
import Spacer from '../../components/Spacer';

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
          <Spacer height={verticalScale(50)} />
          <View style={styles.container}>
            <Text style={[styles.title, { color: theme.colors.onBackground }]}>
              {t('signin')}
            </Text>
            <Spacer height={verticalScale(90)} />
            <LoginForm />
            <Spacer height={verticalScale(40)} />
            <OrSeperator />
            <Spacer height={verticalScale(40)} />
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
