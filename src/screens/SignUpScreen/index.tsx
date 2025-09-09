import { useTranslation } from 'react-i18next';
import AppContainer from '../../components/AppContainer';
import AuthFooter from '../../components/AuthFooter';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { horizontalScale } from '../../utils/metrics';
import styles from './styles';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import OrSeperator from '../../components/OrSeperator';
import SocialSection from '../../components/SocialSection';
import { AuthParamList } from '../../navigations/types';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RegisterForm } from './RegisterForm';
import MainHeader from '../../components/MainHeader';
type SignUpScreenNavProps = NativeStackScreenProps<AuthParamList, 'SignUp'>;

const SignUpScreen: React.FC<SignUpScreenNavProps> = ({ navigation }) => {
  const { t } = useTranslation(undefined, { keyPrefix: 'signup' });
  const { theme } = useTheme();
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
              {t('signup')}
            </Text>
            <RegisterForm />
            <OrSeperator />
            <SocialSection />
          </View>
          <AuthFooter
            label={t('footer.prefix')}
            link={t('footer.link')}
            onPress={() => {
              navigation.replace('SignIn', { transition: 'slide_from_right' });
            }}
          />
        </AppContainer>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

export default SignUpScreen;
