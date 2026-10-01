import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { ForgotPasswordParamList } from '../../../navigations/types';
import BackHeader from '../../../components/BackHeader';
import Spacer from '../../../components/Spacer';
import Button from '../../../components/Button';
import { Icon } from '../../../components/Icon';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { verticalScale } from '../../../utils/metrics';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { useKeyboardHeight } from '../../../hooks/useKeyboardHeight';
import { useSharedStyles, useFpSharedStyles } from '../shared/styles';
import { useFPPassword } from './hooks/useFPPassword';

type Props = NativeStackScreenProps<ForgotPasswordParamList, 'FPPassword'>;

const FPPasswordScreen: React.FC<Props> = () => {
  const { t } = useTranslation();
  const r = useRenk();
  const sharedStyles = useSharedStyles();
  const fpSharedStyles = useFpSharedStyles();
  const insets = useSafeAreaInsets();
  const { goBack } = useAppNavigation();
  const {
    password,
    setLocalPassword,
    passwordConfirm,
    setLocalPasswordConfirm,
    secureText,
    toggleSecure,
    secureTextConfirm,
    toggleSecureConfirm,
    isAllValid,
    loading,
    onSubmit,
  } = useFPPassword();
  const keyboardHeight = useKeyboardHeight();

  const [focusedField, setFocusedField] = useState<
    'password' | 'confirm' | null
  >(null);

  const handlePasswordFocus = useCallback(
    () => setFocusedField('password'),
    [],
  );
  const handleConfirmFocus = useCallback(() => setFocusedField('confirm'), []);
  const handleBlur = useCallback(() => setFocusedField(null), []);

  return (
    <View
      style={[
        sharedStyles.container,
        { backgroundColor: r('zemin', K.black2), paddingTop: insets.top },
      ]}
    >
      <ScrollView
        contentContainerStyle={[
          sharedStyles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, verticalScale(30)) },
        ]}
        keyboardShouldPersistTaps="handled"
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <BackHeader
          onPress={goBack}
          title={t('forgotPasswordFlow.password.header')}
        />

        <Spacer height={verticalScale(24)} />

        <View
          style={[
            sharedStyles.inputContainer,
            focusedField === 'password' && sharedStyles.inputContainerFocused,
          ]}
        >
          <Icon name="password" size={20} color="none" />
          <TextInput
            style={sharedStyles.textInput}
            placeholder={t('forgotPasswordFlow.password.placeholder')}
            placeholderTextColor={r('solukIkincil', K.white40)}
            value={password}
            onChangeText={setLocalPassword}
            secureTextEntry={secureText}
            autoFocus
            onFocus={handlePasswordFocus}
            onBlur={handleBlur}
          />
          <Pressable onPress={toggleSecure} hitSlop={8}>
            <Icon
              name={secureText ? 'password-eye-close' : 'password-eye-open'}
              size={20}
              color="none"
            />
          </Pressable>
        </View>

        <Spacer height={verticalScale(12)} />

        <View
          style={[
            sharedStyles.inputContainer,
            focusedField === 'confirm' && sharedStyles.inputContainerFocused,
          ]}
        >
          <Icon name="password" size={20} color="none" />
          <TextInput
            style={sharedStyles.textInput}
            placeholder={t('forgotPasswordFlow.password.placeHolderAgain')}
            placeholderTextColor={r('solukIkincil', K.white40)}
            value={passwordConfirm}
            onChangeText={setLocalPasswordConfirm}
            secureTextEntry={secureTextConfirm}
            onFocus={handleConfirmFocus}
            onBlur={handleBlur}
          />
          <Pressable onPress={toggleSecureConfirm} hitSlop={8}>
            <Icon
              name={
                secureTextConfirm ? 'password-eye-close' : 'password-eye-open'
              }
              size={20}
              color="none"
            />
          </Pressable>
        </View>

        <View style={sharedStyles.infoCard}>
          <Text style={sharedStyles.infoCardTitle}>
            {t('forgotPasswordFlow.password.suggestions.title')}
          </Text>
          <View style={sharedStyles.infoCardRow}>
            <Text style={sharedStyles.infoCardNumber}>1.</Text>
            <Text style={sharedStyles.infoCardText}>
              {t('forgotPasswordFlow.password.suggestions.validation')}
            </Text>
          </View>
          <View style={sharedStyles.infoCardRow}>
            <Text style={sharedStyles.infoCardNumber}>2.</Text>
            <Text style={sharedStyles.infoCardText}>
              {t('forgotPasswordFlow.password.suggestions.security')}
            </Text>
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          sharedStyles.bottomContainer,
          {
            backgroundColor: r('zemin', K.black2),
            paddingBottom:
              (Platform.OS === 'ios' ? keyboardHeight : 0) ||
              Math.max(insets.bottom, verticalScale(16)),
          },
        ]}
      >
        <Button
          label={t('forgotPasswordFlow.password.button')}
          onPress={onSubmit}
          loading={loading}
          color={
            isAllValid
              ? [r('vurgu', K.cyan), r('vurguUstu', K.dark2)]
              : [r('vurgu', K.cyan10, 0.1), r('solukIkincil', K.white40)]
          }
          style={[fpSharedStyles.buttonStyle, fpSharedStyles.buttonTextStyle]}
        />
        <Spacer height={verticalScale(16)} />
      </View>
    </View>
  );
};

export default FPPasswordScreen;
