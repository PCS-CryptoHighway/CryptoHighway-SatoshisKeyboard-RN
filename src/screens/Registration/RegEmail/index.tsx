import React from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { RegistrationParamList } from '../../../navigations/types';
import BackHeader from '../../../components/BackHeader';
import Spacer from '../../../components/Spacer';
import Button from '../../../components/Button';
import { Icon } from '../../../components/Icon';
import { COLORS } from '../../../theme/colors';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { verticalScale, moderateScale } from '../../../utils/metrics';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { sharedStyles } from '../shared/styles';
import { useRegEmail } from './hooks/useRegEmail';

type Props = NativeStackScreenProps<RegistrationParamList, 'RegEmail'>;

const RegEmailScreen: React.FC<Props> = () => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { goBack } = useAppNavigation();
  const { email, setLocalEmail, loading, error, isFilled, clearError, onSubmit } = useRegEmail();

  return (
    <View style={[sharedStyles.container, { backgroundColor: theme.colors.background, paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={[sharedStyles.scrollContent, { paddingBottom: Math.max(insets.bottom, verticalScale(30)) }]}
        keyboardShouldPersistTaps="handled"
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <BackHeader onPress={goBack} title={t('registration.email.header')} />
        <Text style={sharedStyles.subtitle}>{t('registration.email.subtitle')}</Text>
        <Text style={[sharedStyles.stepIndicator, { marginTop: verticalScale(4) }]}>{t('registration.stepOf', { step: 1, total: 7 })}</Text>

        <Spacer height={verticalScale(24)} />

        <View style={[sharedStyles.inputContainer, error ? sharedStyles.inputContainerError : undefined]}>
          <Icon name="email" size={20} color="none" />
          <TextInput
            style={sharedStyles.textInput}
            placeholder={t('registration.email.placeholder')}
            placeholderTextColor={COLORS.white40}
            value={email}
            onChangeText={text => { setLocalEmail(text); clearError(); }}
            autoCapitalize="none"
            keyboardType="email-address"
            autoFocus
          />
        </View>

        {error && (
          <View style={sharedStyles.errorContainer}>
            <Icon name="danger" size={16} />
            <Text style={sharedStyles.errorText}>{t(error)}</Text>
          </View>
        )}
      </ScrollView>

      <KeyboardAvoidingView
        behavior="padding"
        enabled={Platform.OS === 'android'}
        keyboardVerticalOffset={0}
      >
        <View style={[sharedStyles.bottomContainer, { backgroundColor: theme.colors.background, paddingBottom: Math.max(insets.bottom, verticalScale(16)) }]}>
          <Button
            label={t('registration.email.button')}
            onPress={onSubmit}
            loading={loading}
            color={isFilled ? [COLORS.cyan, COLORS.dark2] : [COLORS.cyan10, COLORS.white40]}
            style={[
              { height: verticalScale(52) },
              { fontFamily: 'Inter-SemiBold', fontSize: moderateScale(16) },
            ]}
          />
          <Spacer height={verticalScale(16)} />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

export default RegEmailScreen;
