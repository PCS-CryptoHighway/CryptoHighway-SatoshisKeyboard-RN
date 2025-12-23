import { useTranslation } from 'react-i18next';
import AppContainer from '../../components/AppContainer';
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
import MainHeader from '../../components/MainHeader';
import { CreatePasswordForm } from './CreatePasswordForm';
import Spacer from '../../components/Spacer';
import { FooterAgreement } from '../../components/Auth/FooterAgreement';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthParamList } from '../../navigations/types';

type CreatePasswordScreenProps = NativeStackScreenProps<
  AuthParamList,
  'CreatePassword'
>;

const CreatePasswordScreen: React.FC<CreatePasswordScreenProps> = ({
  route,
}) => {
  const { t } = useTranslation(undefined, { keyPrefix: 'createpassword' });
  const { identifier, name } = route.params;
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
            <CreatePasswordForm
              identifier={identifier ?? ''}
              name={name ?? ''}
            />
          </View>
          <FooterAgreement onPressPolicy={() => {}} onPressTerms={() => {}} />
        </AppContainer>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

export default CreatePasswordScreen;
