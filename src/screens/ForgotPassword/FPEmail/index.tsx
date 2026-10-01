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
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { verticalScale } from '../../../utils/metrics';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { useKeyboardHeight } from '../../../hooks/useKeyboardHeight';
import { useSharedStyles, useFpSharedStyles } from '../shared/styles';
import useStyles from './styles';
import { useFPEmail } from './hooks/useFPEmail';

type Props = NativeStackScreenProps<ForgotPasswordParamList, 'FPEmail'>;

const FPEmailScreen: React.FC<Props> = () => {
  const { t } = useTranslation();
  const r = useRenk();
  const sharedStyles = useSharedStyles();
  const fpSharedStyles = useFpSharedStyles();
  const insets = useSafeAreaInsets();
  const styles = useStyles();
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
            placeholderTextColor={r('solukIkincil', K.white40)}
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
            backgroundColor: r('zemin', K.black2),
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
              ? [r('vurgu', K.cyan), r('vurguUstu', K.dark2)]
              : [r('vurgu', K.cyan10, 0.1), r('solukIkincil', K.white40)]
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
