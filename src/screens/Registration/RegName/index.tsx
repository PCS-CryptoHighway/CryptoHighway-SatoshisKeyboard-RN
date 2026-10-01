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
import { useRegName } from './hooks/useRegName';

type Props = NativeStackScreenProps<RegistrationParamList, 'RegName'>;

const RegNameScreen: React.FC<Props> = () => {
  const { t } = useTranslation();
  const r = useRenk();
  const styles = useStyles();
  const sharedStyles = useSharedStyles();
  const insets = useSafeAreaInsets();
  const { goBack } = useAppNavigation();
  const { name, setLocalName, error, isFilled, clearError, onSubmit } = useRegName();
  const keyboardHeight = useKeyboardHeight();

  return (
    <View style={[sharedStyles.container, { backgroundColor: r('zemin', K.black2), paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <BackHeader onPress={goBack} title={t('registration.name.header')} />

        <View style={styles.inputArea}>
          <TextInput
            style={styles.bigTextInput}
            placeholder={t('registration.name.placeholder')}
            placeholderTextColor={r('solukIkincil', K.white20)}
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

      <View style={[sharedStyles.bottomContainer, { backgroundColor: r('zemin', K.black2), paddingBottom: (Platform.OS === 'ios' ? keyboardHeight : 0) || Math.max(insets.bottom, verticalScale(16)) }]}>
        <Button
          label={t('registration.name.button')}
          onPress={onSubmit}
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

export default RegNameScreen;
