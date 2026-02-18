import React from 'react';
import {
  View,
  Text,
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
import { sharedStyles } from '../shared/styles';
import styles from './styles';
import { useRegFinal } from './hooks/useRegFinal';
import { PRESET_AVATARS } from '../RegAvatar/hooks/useRegAvatar';

type Props = NativeStackScreenProps<RegistrationParamList, 'RegFinal'>;

const RegFinalScreen: React.FC<Props> = () => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { goBack } = useAppNavigation();
  const { email, name, username, avatarUrl, loading, error, onStart } = useRegFinal();

  const selectedAvatar = PRESET_AVATARS.find(a => a.id === avatarUrl);

  return (
    <View style={[sharedStyles.container, { backgroundColor: theme.colors.background, paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={[sharedStyles.scrollContent, { paddingBottom: Math.max(insets.bottom, verticalScale(30)) }]}
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <BackHeader onPress={goBack} title={t('registration.final.header')} />
        <Text style={sharedStyles.subtitle}>{t('registration.final.subtitle')}</Text>
        <Text style={[sharedStyles.stepIndicator, { marginTop: verticalScale(4) }]}>{t('registration.stepOf', { step: 7, total: 7 })}</Text>

        <Spacer height={verticalScale(32)} />

        <View style={styles.summaryContainer}>
          {selectedAvatar && (
            <>
              <View style={styles.summaryRow}>
                <View style={[styles.summaryAvatar, { backgroundColor: selectedAvatar.color }]}>
                  <Text style={styles.summaryAvatarText}>{selectedAvatar.label}</Text>
                </View>
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryLabel}>{t('registration.final.summaryAvatar')}</Text>
                  <Text style={styles.summaryValue}>{selectedAvatar.label}</Text>
                </View>
              </View>
              <View style={styles.divider} />
            </>
          )}

          <View style={styles.summaryRow}>
            <Icon name="profile" size={20} color="none" />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>{t('registration.final.summaryName')}</Text>
              <Text style={styles.summaryValue}>{name}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.summaryRow}>
            <Icon name="person" size={20} color="none" />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>{t('registration.final.summaryUsername')}</Text>
              <Text style={styles.summaryValue}>@{username}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.summaryRow}>
            <Icon name="email" size={20} color="none" />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>{t('registration.final.summaryEmail')}</Text>
              <Text style={styles.summaryValue}>{email}</Text>
            </View>
          </View>
        </View>

        {error && (
          <View style={[sharedStyles.errorContainer, { marginTop: verticalScale(16) }]}>
            <Icon name="danger" size={16} />
            <Text style={sharedStyles.errorText}>{t(error)}</Text>
          </View>
        )}
      </ScrollView>

      <View style={[sharedStyles.bottomContainer, { backgroundColor: theme.colors.background, paddingBottom: Math.max(insets.bottom, verticalScale(16)) }]}>
        <Button
          label={t('registration.final.button')}
          onPress={onStart}
          loading={loading}
          color={[COLORS.cyan, COLORS.dark2]}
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

export default RegFinalScreen;
