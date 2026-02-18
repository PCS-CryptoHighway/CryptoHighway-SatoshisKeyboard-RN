import React from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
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
import styles from './styles';
import { useRegPassword } from './hooks/useRegPassword';

type Props = NativeStackScreenProps<RegistrationParamList, 'RegPassword'>;

interface StrengthItemProps {
  met: boolean;
  label: string;
}

const StrengthItem: React.FC<StrengthItemProps> = ({ met, label }) => (
  <View style={styles.strengthRow}>
    <View style={[styles.strengthDot, { backgroundColor: met ? COLORS.cyan : COLORS.white20 }]} />
    <Text style={[styles.strengthText, { color: met ? COLORS.cyan : COLORS.white40 }]}>{label}</Text>
  </View>
);

const RegPasswordScreen: React.FC<Props> = () => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { goBack } = useAppNavigation();
  const { password, setLocalPassword, secureText, toggleSecure, strength, isAllValid, onSubmit } = useRegPassword();

  return (
    <View style={[sharedStyles.container, { backgroundColor: theme.colors.background, paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={[sharedStyles.scrollContent, { paddingBottom: Math.max(insets.bottom, verticalScale(30)) }]}
        keyboardShouldPersistTaps="handled"
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <BackHeader onPress={goBack} title={t('registration.password.header')} />
        <Text style={sharedStyles.subtitle}>{t('registration.password.subtitle')}</Text>
        <Text style={[sharedStyles.stepIndicator, { marginTop: verticalScale(4) }]}>{t('registration.stepOf', { step: 5, total: 7 })}</Text>

        <Spacer height={verticalScale(24)} />

        <View style={sharedStyles.inputContainer}>
          <Icon name="password" size={20} color="none" />
          <TextInput
            style={sharedStyles.textInput}
            placeholder={t('registration.password.placeholder')}
            placeholderTextColor={COLORS.white40}
            value={password}
            onChangeText={setLocalPassword}
            secureTextEntry={secureText}
            autoFocus
          />
          <Pressable onPress={toggleSecure} hitSlop={8}>
            <Icon name={secureText ? 'password-eye-close' : 'password-eye-open'} size={20} color="none" />
          </Pressable>
        </View>

        <View style={styles.strengthContainer}>
          <StrengthItem met={strength.hasMinLength} label={t('registration.password.strength.minLength')} />
          <StrengthItem met={strength.hasUppercase} label={t('registration.password.strength.uppercase')} />
          <StrengthItem met={strength.hasLowercase} label={t('registration.password.strength.lowercase')} />
          <StrengthItem met={strength.hasNumber} label={t('registration.password.strength.number')} />
          <StrengthItem met={strength.hasSpecial} label={t('registration.password.strength.special')} />
        </View>
      </ScrollView>

      <KeyboardAvoidingView
        behavior="padding"
        enabled={Platform.OS === 'android'}
        keyboardVerticalOffset={0}
      >
        <View style={[sharedStyles.bottomContainer, { backgroundColor: theme.colors.background, paddingBottom: Math.max(insets.bottom, verticalScale(16)) }]}>
          <Button
            label={t('registration.password.button')}
            onPress={onSubmit}
            color={isAllValid ? [COLORS.cyan, COLORS.dark2] : [COLORS.cyan10, COLORS.white40]}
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

export default RegPasswordScreen;
