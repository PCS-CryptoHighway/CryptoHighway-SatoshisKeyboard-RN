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

const SignInScreen = () => {
  const { t } = useTranslation(undefined, { keyPrefix: 'signin' });
  const { theme } = useTheme();
  console.log('Deneme');

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <AppContainer paddingHorizontal={horizontalScale(16)}>
            <MainHeader />
            <View style={styles.container}>
              <Text
                style={[styles.title, { color: theme.colors.onBackground }]}
              >
                {t('signin')}
              </Text>
              <LoginForm />
              <OrSeperator />
              <SocialSection />
            </View>
            <AuthFooter
              label={t('footer.prefix')}
              link={t('footer.link')}
              onPress={() => {}}
            />
          </AppContainer>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

export default SignInScreen;
