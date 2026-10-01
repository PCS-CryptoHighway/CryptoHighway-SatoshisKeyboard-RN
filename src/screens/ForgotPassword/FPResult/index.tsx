import React from 'react';
import { View, Text, Image } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { ForgotPasswordParamList } from '../../../navigations/types';
import Button from '../../../components/Button';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { IMAGES } from '../../../constants/images';
import { verticalScale } from '../../../utils/metrics';
import Spacer from '../../../components/Spacer';
import useStyles from './styles';
import { useFPResult } from './hooks/useFPResult';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BackHeader from '../../../components/BackHeader';

type Props = NativeStackScreenProps<ForgotPasswordParamList, 'FPResult'>;

const FPResultScreen: React.FC<Props> = ({ route }) => {
  const { success } = route.params;
  const r = useRenk();
  const styles = useStyles();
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
      <BackHeader title="" onPress={onPress} />
      <View style={styles.content}>
        <Spacer height={verticalScale(16)} />
        <Text style={styles.titleText}>{t(titleKey)}</Text>
        <Spacer height={verticalScale(16)} />
        <Text style={styles.descriptionText}>{t(descKey)}</Text>
        <View style={styles.imageContainer}>
          <Image source={bgImage} style={styles.backgroundImage} />
        </View>
      </View>
      <View style={styles.buttonContainer}>
        <Button
          label={t(buttonKey)}
          onPress={onPress}
          color={[r('vurgu', K.cyan), r('vurguUstu', K.dark2)]}
          style={[styles.buttonStyle, styles.buttonTextStyle]}
        />
      </View>
    </View>
  );
};

export default FPResultScreen;
