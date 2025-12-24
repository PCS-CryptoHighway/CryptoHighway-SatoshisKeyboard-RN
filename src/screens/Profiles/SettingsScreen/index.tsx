import { Linking, View } from 'react-native';
import React from 'react';
import styles from './styles';
import SubHeader from '../../../components/SubHeader';
import { horizontalScale } from '../../../utils/metrics';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { ScrollView } from 'react-native-gesture-handler';
import SettingsSectionTitle from './SettingsSectionTitle';
import SettingsSectionItem from './SettingsSectionItem';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { ProfileStackParamList } from '../../../navigations/types';
import { useTranslation } from 'react-i18next';
import { SheetAPI } from '../../../store/sheetStore';
import { setLanguage } from '../../../localization/i18n';
import ChangePasswordSheet from './ChangePasswordSheet';
import NotificationBody from '../../../components/Sheet/NotificationBody';
import {
  TermsOfUseBody,
  PrivacyPolicyBody,
} from '../../../components/Sheet/TermsOfUseBody';
import AppVersionBody from '../../../components/Sheet/AppVersionBody';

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

  const openAppVersionSheet = () => {
    SheetAPI.open(
      'custom',
      {
        render: id => <AppVersionBody id={id} />,
      },
      {
        allowBackdropClose: true,
        snapPoints: ['40%'],
        initialSnapIndex: 0,
        wrapWithBase: false,
      },
    );
  };

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <SubHeader
        style={{ paddingLeft: horizontalScale(16) }}
        onCurrencyPress={() => navigation.navigate('Wallet')}
      />

      <ScrollView style={styles.scrollView}>
        <SettingsSectionTitle title={t('general.title')} />
        {/* <SettingsSectionItem
          title={t('general.theme')}
          subtitle={t('general.themeValue')}
        /> */}
        <SettingsSectionItem
          title={t('general.notifications')}
          onPress={openNotificationSheet}
        />
        <SettingsSectionItem
          title={t('general.language')}
          subtitle={languageSubtitle}
          onPress={openLanguageSheet}
        />

        <SettingsSectionTitle title={t('account.title')} />
        <SettingsSectionItem
          title={t('account.changePassword')}
          onPress={openChangePasswordSheet}
        />

        <SettingsSectionTitle title={t('legal.title')} />
        <SettingsSectionItem
          title={t('legal.privacy')}
          onPress={openPrivacyPolicySheet}
        />
        <SettingsSectionItem
          title={t('legal.terms')}
          onPress={openTermsOfUseSheet}
        />

        <SettingsSectionTitle title={t('about.title')} />
        <SettingsSectionItem
          title={t('about.appVersion')}
          onPress={openAppVersionSheet}
        />
        <SettingsSectionItem
          title={t('about.checkUpdates')}
          onPress={handleCheckUpdates}
        />
      </ScrollView>
    </View>
  );
};

export default SettingsScreen;
