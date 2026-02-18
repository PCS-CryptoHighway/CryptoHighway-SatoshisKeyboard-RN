import React from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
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
import { useKeyboardHeight } from '../../../hooks/useKeyboardHeight';
import { sharedStyles } from '../shared/styles';
import { useRegName } from './hooks/useRegName';

type Props = NativeStackScreenProps<RegistrationParamList, 'RegName'>;

const RegNameScreen: React.FC<Props> = () => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { goBack } = useAppNavigation();
  const { name, setLocalName, error, isFilled, clearError, onSubmit } = useRegName();
  const keyboardHeight = useKeyboardHeight();

  return (
    <View style={[sharedStyles.container, { backgroundColor: theme.colors.background, paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={[sharedStyles.scrollContent, { paddingBottom: Math.max(insets.bottom, verticalScale(30)) }]}
        keyboardShouldPersistTaps="handled"
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <BackHeader onPress={goBack} title={t('registration.name.header')} />
        <Text style={sharedStyles.subtitle}>{t('registration.name.subtitle')}</Text>

        <Spacer height={verticalScale(24)} />

        <View style={[sharedStyles.inputContainer, error ? sharedStyles.inputContainerError : undefined]}>
          <Icon name="profile" size={20} color="none" />
          <TextInput
            style={sharedStyles.textInput}
            placeholder={t('registration.name.placeholder')}
            placeholderTextColor={COLORS.white40}
            value={name}
            onChangeText={text => { setLocalName(text); clearError(); }}
            autoCapitalize="words"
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

      <View style={[sharedStyles.bottomContainer, { backgroundColor: theme.colors.background, paddingBottom: keyboardHeight || Math.max(insets.bottom, verticalScale(16)) }]}>
        <Button
          label={t('registration.name.button')}
          onPress={onSubmit}
          color={isFilled ? [COLORS.cyan, COLORS.dark2] : [COLORS.cyan10, COLORS.white40]}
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

export default RegNameScreen;
