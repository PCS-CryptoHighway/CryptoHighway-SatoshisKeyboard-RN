import { Linking, Text, View } from 'react-native';
import React from 'react';
import styles from './styles';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { ScrollView } from 'react-native-gesture-handler';
import SettingsSectionTitle from './SettingsSectionTitle';
import BackHeader from '../../../components/BackHeader';
import ProfileCard from './components/ProfileCard';
import SectionCard from './components/SectionCard';
import Spacer from '../../../components/Spacer';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { ProfileStackParamList } from '../../../navigations/types';
import { useTranslation } from 'react-i18next';
import { SheetAPI } from '../../../store/sheetStore';
import { setLanguage } from '../../../localization/i18n';
import { verticalScale } from '../../../utils/metrics';
import ChangePasswordSheet from './ChangePasswordSheet';
import NotificationBody from '../../../components/Sheet/NotificationBody';
import {
  TermsOfUseBody,
  PrivacyPolicyBody,
} from '../../../components/Sheet/TermsOfUseBody';

const SettingsScreen = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp<ProfileStackParamList>>();
  const { t, i18n } = useTranslation(undefined, {
    keyPrefix: 'settingsScreen',
  });

  const languageSubtitle = i18n.language?.startsWith('tr')
    ? t('general.languageTurkish')
    : t('general.languageEnglish');

  const openLanguageSheet = () => {
    SheetAPI.open(
      'dialog',
      {
        title: t('general.languageSheetTitle'),
        message: t('general.languageSheetMessage'),
        primary: {
          label: t('general.languageEnglish'),
          onPress: async () => {
            await setLanguage('en');
          },
        },
        secondary: {
          label: t('general.languageTurkish'),
          onPress: async () => {
            await setLanguage('tr');
          },
        },
      },
      {
        allowBackdropClose: true,
        snapPoints: ['35%'],
      },
    );
  };

  const openChangePasswordSheet = () => {
    SheetAPI.open(
      'custom',
      {
        render: id => <ChangePasswordSheet id={id} />,
      },
      {
        allowBackdropClose: true,
        snapPoints: ['90%'],
        initialSnapIndex: 0,
      },
    );
  };

  const openNotificationSheet = () => {
    SheetAPI.open(
      'custom',
      {
        render: id => <NotificationBody id={id} />,
      },
      {
        allowBackdropClose: true,
        snapPoints: ['85%'],
        initialSnapIndex: 0,
      },
    );
  };

  const handleCheckUpdates = async () => {
    const packageName = 'com.pcs.cryptohighway';
    const url = `https://play.google.com/store/apps/details?id=${packageName}`;

    try {
      await Linking.openURL(url);
    } catch (error) {
      console.error('Check updates failed:', error);
    }
  };

  const openTermsOfUseSheet = () => {
    SheetAPI.open(
      'custom',
      {
        render: id => <TermsOfUseBody id={id} />,
      },
      {
        allowBackdropClose: true,
        snapPoints: ['80%'],
        initialSnapIndex: 0,
        wrapWithBase: false,
      },
    );
  };

  const openPrivacyPolicySheet = () => {
    SheetAPI.open(
      'custom',
      {
        render: id => <PrivacyPolicyBody id={id} />,
      },
      {
        allowBackdropClose: true,
        snapPoints: ['80%'],
        initialSnapIndex: 0,
        wrapWithBase: false,
      },
    );
  };

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <BackHeader onPress={() => navigation.goBack()} title={t('title')} />
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <Spacer height={verticalScale(20)} />
        <ProfileCard />
        <Spacer height={verticalScale(20)} />
        <SettingsSectionTitle title={t('general.title')} />
        <Spacer height={verticalScale(12)} />
        <SectionCard
          rows={[
            {
              title: t('general.notifications'),
              onPress: openNotificationSheet,
            },
            {
              title: t('general.language'),
              rightText: languageSubtitle,
              onPress: openLanguageSheet,
            },
          ]}
        />
        <Spacer height={verticalScale(20)} />

        <SettingsSectionTitle title={t('premium.title')} />
        <Spacer height={verticalScale(12)} />
        <SectionCard
          rows={[
            {
              title: t('premium.upgrade'),
              hideArrow: true,
              rightElement: (
                <View style={styles.upgradeButton}>
                  <Text style={styles.upgradeButtonText}>
                    {t('premium.upgradeCta')}
                  </Text>
                </View>
              ),
            },
            {
              title: t('premium.restorePurchases'),
            },
          ]}
        />
        <Spacer height={verticalScale(20)} />

        <SettingsSectionTitle title={t('account.title')} />
        <Spacer height={verticalScale(12)} />
        <SectionCard
          rows={[
            {
              title: t('account.changePassword'),
              onPress: openChangePasswordSheet,
            },
          ]}
        />
        <Spacer height={verticalScale(20)} />

        <SettingsSectionTitle title={t('legal.title')} />
        <Spacer height={verticalScale(12)} />
        <SectionCard
          rows={[
            {
              title: t('legal.privacy'),
              onPress: openPrivacyPolicySheet,
            },
            {
              title: t('legal.terms'),
              onPress: openTermsOfUseSheet,
            },
          ]}
        />
        <Spacer height={verticalScale(20)} />

        <SettingsSectionTitle title={t('about.title')} />
        <Spacer height={verticalScale(12)} />
        <SectionCard
          rows={[
            {
              title: t('about.contact'),
              rightText: t('about.contactEmail'),
              hideArrow: true,
            },
            {
              title: t('about.checkUpdates'),
              onPress: handleCheckUpdates,
            },
          ]}
        />
      </ScrollView>
    </View>
  );
};

export default SettingsScreen;
