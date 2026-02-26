import React from 'react';
import { View, Text, Image, StatusBar } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { ForgotPasswordParamList } from '../../../navigations/types';
import Button from '../../../components/Button';
import { Icon } from '../../../components/Icon';
import { COLORS } from '../../../theme/colors';
import { IMAGES } from '../../../constants/images';
import { verticalScale } from '../../../utils/metrics';
import Spacer from '../../../components/Spacer';
import styles from './styles';
import { useFPResult } from './hooks/useFPResult';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = NativeStackScreenProps<ForgotPasswordParamList, 'FPResult'>;

const FPResultScreen: React.FC<Props> = ({ route }) => {
  const { success } = route.params;
  const { t } = useTranslation();
  const { onPress } = useFPResult(success);
  const insets = useSafeAreaInsets();

  const bgImage = success
    ? IMAGES.forgotPasswordBg
    : IMAGES.forgotPasswordBgError;
  const titleKey = success
    ? 'forgotPasswordFlow.result.success.title'
    : 'forgotPasswordFlow.result.error.title';
  const descKey = success
    ? 'forgotPasswordFlow.result.success.description'
    : 'forgotPasswordFlow.result.error.description';
  const buttonKey = success
    ? 'forgotPasswordFlow.result.success.button'
    : 'forgotPasswordFlow.result.error.button';

  return (
    <View
      style={[
        styles.container,
        {
          paddingBottom:
            insets.bottom === 0 ? verticalScale(16) : insets.bottom,
          paddingTop: insets.top,
        },
      ]}
    >
      <StatusBar
        barStyle="light-content"
        translucent
        backgroundColor="transparent"
      />

      {/* Fullscreen Background */}
      <Image source={bgImage} style={styles.backgroundImage} />

      {/* Main Content */}
      <View style={styles.content}>
        <View style={styles.logoContainer}>
          <Icon name="header-logo" size={40} color="none" />
        </View>

        <Text style={styles.titleText}>{t(titleKey)}</Text>
        <Spacer height={verticalScale(16)} />
        <Text style={styles.descriptionText}>{t(descKey)}</Text>

        {/* Action Button */}
        <View style={styles.buttonContainer}>
          <Button
            label={t(buttonKey)}
            onPress={onPress}
            color={[COLORS.cyan, COLORS.dark2]}
            style={[styles.buttonStyle, styles.buttonTextStyle]}
          />
        </View>
      </View>
    </View>
  );
};

export default FPResultScreen;
