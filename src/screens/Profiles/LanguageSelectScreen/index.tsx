import React, { useCallback } from 'react';
import { View } from 'react-native';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { ProfileStackParamList } from '../../../navigations/types';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import BackHeader from '../../../components/BackHeader';
import { useTranslation } from 'react-i18next';
import styles from './styles';
import { setLanguage } from '../../../localization/i18n';
import TurkiyeFlag from '../../../assets/icons/turkiye-flag.svg';
import AbdFlag from '../../../assets/icons/abd-flag.svg';
import LanguageItem from './components/LanguageItem';

const LanguageSelectScreen = () => {
  const r = useRenk();
  const navigation = useNavigation<NavigationProp<ProfileStackParamList>>();
  const { t, i18n } = useTranslation(undefined, { keyPrefix: 'settingsScreen' });

  const currentLang = i18n.language?.startsWith('tr') ? 'tr' : 'en';

  const handleSelectTurkish = useCallback(async () => {
    await setLanguage('tr');
  }, []);

  const handleSelectEnglish = useCallback(async () => {
    await setLanguage('en');
  }, []);

  return (
    <View
      style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}
    >
      <BackHeader
        onPress={() => navigation.goBack()}
        title={t('general.language')}
      />

      <LanguageItem
        FlagIcon={TurkiyeFlag}
        label={t('general.languageTurkish')}
        sublabel="Turkish"
        isSelected={currentLang === 'tr'}
        onPress={handleSelectTurkish}
      />

      <LanguageItem
        FlagIcon={AbdFlag}
        label={t('general.languageEnglish')}
        sublabel="English"
        isSelected={currentLang === 'en'}
        onPress={handleSelectEnglish}
      />
    </View>
  );
};

export default LanguageSelectScreen;
