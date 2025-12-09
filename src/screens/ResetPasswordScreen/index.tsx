import { View, Text } from 'react-native';
import React, { useRef } from 'react';
import BackHeader from '../../components/BackHeader';
import AppContainer from '../../components/AppContainer';
import Spacer from '../../components/Spacer';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import styles from './styles';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthParamList } from '../../navigations/types';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { useTranslation } from 'react-i18next';
import { ResetPasswordForm } from './ResetPassowordForm';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import ResetPasswordBottomSheet from './ResetPasswordBottomSheet';

type ResetPasswordScreenProps = NativeStackScreenProps<
  AuthParamList,
  'ResetPassword'
>;

const ResetPasswordScreen: React.FC<ResetPasswordScreenProps> = ({
  navigation,
  route,
}) => {
  const { theme } = useTheme();
  const { resetToken, identifier } = route.params;
  const { t } = useTranslation(undefined, { keyPrefix: 'resetpassword' });
  const sheetRef = useRef<BottomSheetModal>(null);

  const handleSuccess = () => {
    sheetRef.current?.present();
    // Sheet gösterildikten kısa süre sonra login'e yönlendir
    setTimeout(() => {
      sheetRef.current?.dismiss();
      navigation.replace('SignIn', { transition: 'slide_from_left' });
    }, 1500);
  };

  return (
    <AppContainer paddingHorizontal={horizontalScale(16)}>
      <BackHeader onPress={navigation.goBack} />
      <View style={styles.container}>
        <Text style={[styles.title, { color: theme.colors.onBackground }]}>
          {t('title')}
        </Text>
        <Spacer height={verticalScale(22)} />
        <Text style={[styles.subtitle, { color: theme.colors.onBackground }]}>
          {t('subtitle')}
        </Text>
        <Spacer height={verticalScale(40)} />
        <ResetPasswordForm
          sheetRef={sheetRef}
          identifier={identifier}
          resetToken={resetToken}
          onSuccess={handleSuccess}
        />
      </View>
      <ResetPasswordBottomSheet
        onClose={() => {
          sheetRef.current?.dismiss();
          navigation.replace('SignIn', { transition: 'slide_from_left' });
        }}
        ref={sheetRef}
      />
    </AppContainer>
  );
};

export default ResetPasswordScreen;
