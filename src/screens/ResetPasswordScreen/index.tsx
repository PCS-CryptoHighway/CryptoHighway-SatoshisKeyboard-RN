import { View, Text } from 'react-native';
import React, { useRef } from 'react';
import BackHeader from '../../components/BackHeader';
import AppContainer from '../../components/AppContainer';
import Spacer from '../../components/Spacer';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import styles from './styles';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthParamList } from '../../navigations/types';
import { useRenk } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';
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
  const r = useRenk();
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
        <Text style={[styles.title, { color: r('metin', K.white2) }]}>
          {t('title')}
        </Text>
        <Spacer height={verticalScale(22)} />
        <Text style={[styles.subtitle, { color: r('metin', K.white2) }]}>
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
