import { useTranslation } from 'react-i18next';
import AppContainer from '../../components/AppContainer';
import AuthFooter from '../../components/Auth/AuthFooter';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import styles from './styles';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { AuthParamList } from '../../navigations/types';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import MainHeader from '../../components/MainHeader';
import { CreatePasswordForm } from './CreatePasswordForm';
import Spacer from '../../components/Spacer';
import { FooterAgreement } from '../../components/Auth/FooterAgreement';

const CreatePasswordScreen = () => {
  const { t } = useTranslation(undefined, { keyPrefix: 'createpassword' });
  const { theme } = useTheme();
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
              {t('title')}
            </Text>
            <Spacer height={verticalScale(90)} />
            <CreatePasswordForm />
          </View>
          <FooterAgreement onPressPolicy={() => {}} onPressTerms={() => {}} />
        </AppContainer>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

export default CreatePasswordScreen;
