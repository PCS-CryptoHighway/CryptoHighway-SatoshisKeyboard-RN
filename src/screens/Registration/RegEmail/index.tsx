import React from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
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
import SocialSectionV2 from '../../../components/Auth/SocialSectionV2';
import SocialButtonV2 from '../../../components/Auth/SocialButtonV2';
import { useAuthApple } from '../../../hook/useAuthApple';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { verticalScale, moderateScale } from '../../../utils/metrics';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { useKeyboardHeight } from '../../../hooks/useKeyboardHeight';
import { useSharedStyles } from '../shared/styles';
import useStyles from './styles';
import { useRegEmail } from './hooks/useRegEmail';

type Props = NativeStackScreenProps<RegistrationParamList, 'RegEmail'>;

const RegEmailScreen: React.FC<Props> = () => {
  const { t } = useTranslation();
  const apple = useAuthApple();
  const r = useRenk();
  const styles = useStyles();
  const sharedStyles = useSharedStyles();
  const insets = useSafeAreaInsets();
  const { goBack, navigateTo } = useAppNavigation();
  const { email, setLocalEmail, loading, error, isFilled, clearError, onSubmit } = useRegEmail();
  const keyboardHeight = useKeyboardHeight();
  const [focused, setFocused] = React.useState(false);

  return (
    <View style={[sharedStyles.container, { backgroundColor: r('zemin', K.black2), paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={[sharedStyles.scrollContent, { paddingBottom: Math.max(insets.bottom, verticalScale(30)) }]}
        keyboardShouldPersistTaps="handled"
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <BackHeader onPress={goBack} title={t('registration.email.header')} />
        <Text style={sharedStyles.subtitle}>{t('registration.email.subtitle')}</Text>

        <Spacer height={verticalScale(24)} />

        <View style={[sharedStyles.inputContainer, focused && sharedStyles.inputContainerFocused, error ? sharedStyles.inputContainerError : undefined]}>
          <Icon name="email" size={20} color="none" />
          <TextInput
            style={sharedStyles.textInput}
            placeholder={t('registration.email.placeholder')}
            placeholderTextColor={r('solukIkincil', K.white40)}
            value={email}
            onChangeText={text => { setLocalEmail(text); clearError(); }}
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

        <Spacer height={verticalScale(24)} />

        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>{t('common.or')}</Text>
          <View style={styles.dividerLine} />
        </View>

        <Spacer height={verticalScale(16)} />

        {apple.gorunur ? (
          // A-3: Android'de Apple, bayrak açıkken Google'ın yanında (iOS sırası).
          <View style={styles.socialRow}>
            <SocialButtonV2 icon="apple" onPress={apple.handleAppleSignIn} />
            <SocialSectionV2 />
          </View>
        ) : (
          <SocialSectionV2 style={{ justifyContent: 'center' }} />
        )}
      </ScrollView>

      <View style={[sharedStyles.bottomContainer, { backgroundColor: r('zemin', K.black2), paddingBottom: (Platform.OS === 'ios' ? keyboardHeight : 0) || Math.max(insets.bottom, verticalScale(16)) }]}>
        <Button
          label={t('registration.email.button')}
          onPress={onSubmit}
          loading={loading}
          color={isFilled ? [r('vurgu', K.cyan), r('vurguUstu', K.dark2)] : [r('vurgu', K.cyan10, 0.1), r('solukIkincil', K.white40)]}
          style={[
            { height: verticalScale(52) },
            { fontFamily: 'Inter-SemiBold', fontSize: moderateScale(16) },
          ]}
        />
        <Spacer height={verticalScale(16)} />
        <View style={styles.footerRow}>
          <Text style={styles.footerText}>{t('registration.email.footer.prefix')}</Text>
          <Text style={styles.footerLink} onPress={() => navigateTo('SignIn')}>
            {t('registration.email.footer.link')}
          </Text>
        </View>
        <Spacer height={verticalScale(16)} />
      </View>
    </View>
  );
};

export default RegEmailScreen;
