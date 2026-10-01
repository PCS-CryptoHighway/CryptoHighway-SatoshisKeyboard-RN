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
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { verticalScale, moderateScale } from '../../../utils/metrics';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { useKeyboardHeight } from '../../../hooks/useKeyboardHeight';
import { useSharedStyles } from '../shared/styles';
import useStyles from './styles';
import { useRegUsername } from './hooks/useRegUsername';

type Props = NativeStackScreenProps<RegistrationParamList, 'RegUsername'>;

const RegUsernameScreen: React.FC<Props> = () => {
  const { t } = useTranslation();
  const r = useRenk();
  const styles = useStyles();
  const sharedStyles = useSharedStyles();
  const insets = useSafeAreaInsets();
  const { goBack } = useAppNavigation();
  const { username, setLocalUsername, loading, error, isFilled, isAvailable, checking, clearError, onSubmit } = useRegUsername();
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
        <BackHeader onPress={goBack} title={t('registration.username.header')} />
        <Spacer height={verticalScale(4)} />

        <View style={[sharedStyles.inputContainer, focused && sharedStyles.inputContainerFocused, error ? sharedStyles.inputContainerError : undefined]}>
          <Icon name="person" size={20} color="none" />
          <TextInput
            style={sharedStyles.textInput}
            placeholder={t('registration.username.placeholder')}
            placeholderTextColor={r('solukIkincil', K.white40)}
            value={username}
            onChangeText={text => { setLocalUsername(text.toLowerCase().replace(/\s/g, '')); clearError(); }}
            autoCapitalize="none"
            autoCorrect={false}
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

        {isAvailable && !error && (
          <View style={styles.availableContainer}>
            <Icon name="tick" size={16} />
            <Text style={styles.availableText}>{t('registration.username.validation.valid')}</Text>
          </View>
        )}
      </ScrollView>

      <View style={[sharedStyles.bottomContainer, { backgroundColor: r('zemin', K.black2), paddingBottom: (Platform.OS === 'ios' ? keyboardHeight : 0) || Math.max(insets.bottom, verticalScale(16)) }]}>
        <Button
          label={t('registration.username.button')}
          onPress={onSubmit}
          loading={loading || checking}
          color={isFilled ? [r('vurgu', K.cyan), r('vurguUstu', K.dark2)] : [r('vurgu', K.cyan10, 0.1), r('solukIkincil', K.white40)]}
          style={[
            { height: verticalScale(52) },
            { fontFamily: 'Inter-SemiBold', fontSize: moderateScale(16) },
          ]}
        />
        <Spacer height={verticalScale(16)} />
      </View>
    </View>
  );
};

export default RegUsernameScreen;
