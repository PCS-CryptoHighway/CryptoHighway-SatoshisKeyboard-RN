import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  Image,
  StatusBar,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/Button';
import { Icon } from '../../../components/Icon';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { IMAGES } from '../../../constants/images';
import { verticalScale, moderateScale } from '../../../utils/metrics';
import useStyles from './styles';
import { useRegFinal } from './hooks/useRegFinal';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RegistrationParamList, RootStackParamList } from '../../../navigations/types';

type Props = CompositeScreenProps<
  NativeStackScreenProps<RegistrationParamList, 'RegFinal'>,
  NativeStackScreenProps<RootStackParamList>
>;

const RegFinalScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation();
  const r = useRenk();
  const styles = useStyles();
  const { name, avatarUrl, loading, onStart } = useRegFinal();
  const insets = useSafeAreaInsets();

  const openTermsOfUse = useCallback(() => navigation.navigate('TermsOfUse'), [navigation]);
  const openPrivacyPolicy = useCallback(() => navigation.navigate('PrivacyPolicy'), [navigation]);

  const renderFooter = useCallback(() => {
    const raw = t('registration.final.footer');
    const parts = raw.split(/(<bold>.*?<\/bold>)/g);

    const handlers: Record<string, () => void> = {
      'Terms of Use': openTermsOfUse,
      'Kullanım Koşulları': openTermsOfUse,
      'Privacy Policy': openPrivacyPolicy,
      "Gizlilik Sözleşmesi'ni": openPrivacyPolicy,
    };

    return parts.map((part, index) => {
      if (part.startsWith('<bold>')) {
        const content = part.replace(/<\/?bold>/g, '');
        const onPress = handlers[content];
        return (
          <Text
            key={index}
            style={styles.footerBold}
            onPress={onPress}
            suppressHighlighting
          >
            {content}
          </Text>
        );
      }
      return part;
    });
  }, [t, openTermsOfUse, openPrivacyPolicy, styles]);

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom === 0 ? verticalScale(16) : insets.bottom, paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Fullscreen Background */}
      <Image source={IMAGES.mainBg} style={styles.backgroundImage} />

      {/* Main Content */}
      <View style={styles.content}>

        <View style={styles.logoContainer}>
          <Icon name="header-logo" size={40} color="none" />
        </View>

        {/* Avatar Section */}
        <View style={styles.avatarContainer}>
          {avatarUrl ? (
            <Image source={{ uri: avatarUrl }} style={styles.avatarImage} />
          ) : (
            <View style={[styles.avatarImage, { backgroundColor: r('girdi', K.white10) }]} />
          )}
        </View>

        {/* Text Section */}
        <Text style={styles.titleText}>{t('registration.final.title')}</Text>
        <Text style={styles.welcomeText}>
          {t('registration.final.welcome', { name: name })}
        </Text>
        <Text style={styles.subtitleText}>{t('registration.final.subtitle')}</Text>

        {/* Action Button */}
        <View style={styles.buttonContainer}>
          <Button
            label={t('registration.final.button')}
            onPress={onStart}
            loading={loading}
            color={[r('vurgu', K.cyan), r('vurguUstu', K.dark2)]}
            style={[
              { height: verticalScale(52) },
              { fontFamily: 'Inter-SemiBold', fontSize: moderateScale(16) },
            ]}
          />
        </View>
      </View>

      {/* Footer / Legal Text */}
      <Text style={styles.footerText}>{renderFooter()}</Text>
    </View>
  );
};

export default RegFinalScreen;
