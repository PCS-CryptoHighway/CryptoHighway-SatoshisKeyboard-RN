import React from 'react';
import {
  View,
  Text,
  Image,
  ImageBackground,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { RegistrationParamList } from '../../../navigations/types';
import Button from '../../../components/Button';
import { Icon } from '../../../components/Icon'; 
import { COLORS } from '../../../theme/colors';
import { IMAGES } from '../../../constants/images';
import { verticalScale, moderateScale } from '../../../utils/metrics';
import styles from './styles';
import { useRegFinal } from './hooks/useRegFinal';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = NativeStackScreenProps<RegistrationParamList, 'RegFinal'>;

const RegFinalScreen: React.FC<Props> = () => {
  const { t } = useTranslation();
  const { name, avatarUrl, loading, onStart } = useRegFinal();
  const insets = useSafeAreaInsets();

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
            <View style={[styles.avatarImage, { backgroundColor: COLORS.white10 }]} />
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
            color={[COLORS.cyan, COLORS.dark2]}
            style={[
              { height: verticalScale(52) },
              { fontFamily: 'Inter-SemiBold', fontSize: moderateScale(16) },
            ]}
          />
        </View>
      </View>
              {/* Footer / Legal Text */}
        <Text style={styles.footerText}>
            {t('registration.final.footer').split(/(<bold>.*?<\/bold>)/g).map((part, index) => {
                if (part.startsWith('<bold>')) {
                    const content = part.replace(/<\/?bold>/g, '');
                    return <Text key={index} style={styles.footerBold}>{content}</Text>;
                }
                return part;
            })}
        </Text>
    </View>
  );
};

export default RegFinalScreen;
