import React from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { RegistrationParamList } from '../../../navigations/types';
import BackHeader from '../../../components/BackHeader';
import Spacer from '../../../components/Spacer';
import Button from '../../../components/Button';
import { COLORS } from '../../../theme/colors';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { verticalScale, moderateScale } from '../../../utils/metrics';
import { useAppNavigation } from '../../../hooks/useAppNavigation';
import { sharedStyles } from '../shared/styles';
import styles from './styles';
import { useRegAvatar, PRESET_AVATARS } from './hooks/useRegAvatar';

type Props = NativeStackScreenProps<RegistrationParamList, 'RegAvatar'>;

const RegAvatarScreen: React.FC<Props> = () => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { goBack } = useAppNavigation();
  const { selectedId, selectAvatar, onSubmit } = useRegAvatar();

  return (
    <View style={[sharedStyles.container, { backgroundColor: theme.colors.background, paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={[sharedStyles.scrollContent, { paddingBottom: Math.max(insets.bottom, verticalScale(30)) }]}
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <BackHeader onPress={goBack} title={t('registration.avatar.header')} />
        <Text style={sharedStyles.subtitle}>{t('registration.avatar.subtitle')}</Text>
        <Text style={[sharedStyles.stepIndicator, { marginTop: verticalScale(4) }]}>{t('registration.stepOf', { step: 6, total: 7 })}</Text>

        <Spacer height={verticalScale(32)} />

        <View style={styles.avatarGrid}>
          {PRESET_AVATARS.map(avatar => (
            <Pressable
              key={avatar.id}
              style={[
                styles.avatarItem,
                { backgroundColor: avatar.color },
                selectedId === avatar.id && styles.avatarItemSelected,
              ]}
              onPress={() => selectAvatar(avatar.id)}
            >
              <Text style={styles.avatarLabel}>{avatar.label}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.skipRow}>
          <Pressable onPress={() => onSubmit(true)}>
            <Text style={styles.skipText}>{t('registration.avatar.skip')}</Text>
          </Pressable>
        </View>
      </ScrollView>

      <View style={[sharedStyles.bottomContainer, { backgroundColor: theme.colors.background, paddingBottom: Math.max(insets.bottom, verticalScale(16)) }]}>
        <Button
          label={t('registration.avatar.button')}
          onPress={() => onSubmit(false)}
          color={selectedId ? [COLORS.cyan, COLORS.dark2] : [COLORS.cyan10, COLORS.white40]}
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

export default RegAvatarScreen;
