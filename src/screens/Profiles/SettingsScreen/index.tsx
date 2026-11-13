import { Clipboard, Linking, Text, View } from 'react-native';
import React, { useState } from 'react';
import useStyles from './styles';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { ScrollView } from 'react-native-gesture-handler';
import SettingsSectionTitle from './SettingsSectionTitle';
import BackHeader from '../../../components/BackHeader';
import ProfileCard from './components/ProfileCard';
import SectionCard from './components/SectionCard';
import FeedbackSection from './components/FeedbackSection';
import Spacer from '../../../components/Spacer';
import { NavigationProp, useNavigation, CompositeNavigationProp } from '@react-navigation/native';
import { ProfileStackParamList, RootStackParamList } from '../../../navigations/types';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { verticalScale } from '../../../utils/metrics';
import { SheetAPI } from '../../../store/sheetStore';
import ChangePasswordSheet from './ChangePasswordSheet';
import NotificationBody, { bildirimPaneliSecenekleri } from '../../../components/Sheet/NotificationBody';

type NavigationType = CompositeNavigationProp<
  NativeStackNavigationProp<ProfileStackParamList, 'Settings'>,
  NativeStackNavigationProp<RootStackParamList>
>;

const SettingsScreen = () => {
  const r = useRenk();
  const styles = useStyles();
  const navigation = useNavigation<NavigationType>();
  const { t, i18n } = useTranslation(undefined, {
    keyPrefix: 'settingsScreen',
  });

  const languageSubtitle = i18n.language?.startsWith('tr')
    ? t('general.languageTurkish')
    : t('general.languageEnglish');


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
      bildirimPaneliSecenekleri(),
    );
  };

  const handleCopyEmail = () => {
    const email = t('about.contactEmail');
    Clipboard.setString(email);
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

  const openTermsOfUseSheet = () => navigation.navigate('TermsOfUse');
  const openPrivacyPolicySheet = () => navigation.navigate('PrivacyPolicy');
  const openLicenses = () => navigation.navigate('OpenSourceLicenses');

  return (
    <View
      style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}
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
              onPress: () => navigation.navigate('LanguageSelect'),
            },
          ]}
        />
        <Spacer height={verticalScale(20)} />

        {/* iOS sırası: General → Feedback (Sound Effects · Haptic Feedback). */}
        <FeedbackSection />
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
            {
              title: t('legal.licenses'),
              onPress: openLicenses,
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
              onPress: handleCopyEmail,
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
