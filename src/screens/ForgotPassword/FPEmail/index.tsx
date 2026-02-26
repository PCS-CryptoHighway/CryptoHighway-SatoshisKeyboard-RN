import React from 'react';
import { View, Text, TextInput, ScrollView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { ForgotPasswordParamList } from '../../../navigations/types';
import BackHeader from '../../../components/BackHeader';
import Spacer from '../../../components/Spacer';
import Button from '../../../components/Button';
import { Icon } from '../../../components/Icon';
import { COLORS } from '../../../theme/colors';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { verticalScale } from '../../../utils/metrics';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { useKeyboardHeight } from '../../../hooks/useKeyboardHeight';
import { sharedStyles, fpSharedStyles } from '../shared/styles';
import styles from './styles';
import { useFPEmail } from './hooks/useFPEmail';

type Props = NativeStackScreenProps<ForgotPasswordParamList, 'FPEmail'>;

const FPEmailScreen: React.FC<Props> = () => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { goBack, navigateTo } = useAppNavigation();
  const {
    email,
    setLocalEmail,
    loading,
    error,
    isFilled,
    clearError,
    onSubmit,
  } = useFPEmail();
  const keyboardHeight = useKeyboardHeight();
  const [focused, setFocused] = React.useState(false);

  return (
    <View
      style={[
        sharedStyles.container,
        { backgroundColor: theme.colors.background, paddingTop: insets.top },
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
          title={t('forgotPasswordFlow.email.header')}
        />
        <Text style={sharedStyles.subtitle}>
          {t('forgotPasswordFlow.email.subtitle')}
        </Text>

        <Spacer height={verticalScale(24)} />

        <View
          style={[
            sharedStyles.inputContainer,
            focused && sharedStyles.inputContainerFocused,
            error ? sharedStyles.inputContainerError : undefined,
          ]}
        >
          <Icon name="email" size={20} color="none" />
          <TextInput
            style={sharedStyles.textInput}
            placeholder={t('forgotPasswordFlow.email.placeholder')}
            placeholderTextColor={COLORS.white40}
            value={email}
            onChangeText={text => {
              setLocalEmail(text);
              clearError();
            }}
            autoCapitalize="none"
            keyboardType="email-address"
            autoFocus
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
          />
        </View>

        {error && (
          <View style={sharedStyles.errorContainer}>
            <Icon name="danger" size={16} />
            <Text style={sharedStyles.errorText}>{t(error)}</Text>
          </View>
        )}
      </ScrollView>

      <View
        style={[
          sharedStyles.bottomContainer,
          {
            backgroundColor: theme.colors.background,
            paddingBottom:
              (Platform.OS === 'ios' ? keyboardHeight : 0) ||
              Math.max(insets.bottom, verticalScale(16)),
          },
        ]}
      >
        <Button
          label={t('forgotPasswordFlow.email.button')}
          onPress={onSubmit}
          loading={loading}
          color={
            isFilled
              ? [COLORS.cyan, COLORS.dark2]
              : [COLORS.cyan10, COLORS.white40]
          }
          style={[fpSharedStyles.buttonStyle, fpSharedStyles.buttonTextStyle]}
        />
        <Spacer height={verticalScale(16)} />
        <View style={styles.footerRow}>
          <Text style={styles.footerText}>
            {t('forgotPasswordFlow.email.footer.prefix')}
          </Text>
          <Text style={styles.footerLink} onPress={() => navigateTo('SignIn')}>
            {t('forgotPasswordFlow.email.footer.link')}
          </Text>
        </View>
        <Spacer height={verticalScale(16)} />
      </View>
    </View>
  );
};

export default FPEmailScreen;
