import { Image, StyleSheet, Text, View, Linking } from 'react-native';
import React from 'react';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../navigations/types';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { IMAGES } from '../../constants/images';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { Button } from '../../components/Button';
import Spacer from '../../components/Spacer';
import { useTranslation } from 'react-i18next';

type NavigationProp = NativeStackNavigationProp<MainStackParamList>;

interface LockScreenProps {
  route?: RouteProp<MainStackParamList, 'LockScreen'>;
  navigation?: NavigationProp;
  showUpdateButton?: boolean;
}

const LockScreen: React.FC<LockScreenProps> = ({
  route: routeProp,
  showUpdateButton = false,
}) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProp<MainStackParamList, 'LockScreen'>>();
  const actualRoute = routeProp || route;
  const title = actualRoute.params?.title ?? 'Coming Soon';
  const subtitle =
    actualRoute.params?.subtitle ??
    "We're preparing the CryptoHighway experience for you. This feature will be available very soon.\n Thank you for your patience!";

  const handleUpdate = async () => {
    const packageName = 'com.pcs.cryptohighway';
    const url = `https://play.google.com/store/apps/details?id=${packageName}`;
    try {
      await Linking.openURL(url);
    } catch (error) {
      console.error('Failed to open Play Store:', error);
    }
  };

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <Image source={IMAGES.equipment} style={styles.equipmentImage} />

      <Text style={[styles.title, { color: theme.colors.onBackground }]}>
        {title}
      </Text>

      <Text style={[styles.subtitle, { color: theme.colors.onBackground }]}>
        {subtitle}
      </Text>

      {showUpdateButton && (
        <>
          <Spacer height={verticalScale(32)} />
          <View style={styles.buttonContainer}>
            <Button
              label={t('lockScreen.updateButton', 'Update Now')}
              onPress={handleUpdate}
              color={[theme.colors.primary, theme.colors.onPrimary]}
            />
          </View>
        </>
      )}
    </View>
  );
};

export default LockScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
  },
  equipmentImage: {
    width: horizontalScale(128),
    height: horizontalScale(128),
    resizeMode: 'cover',
    alignSelf: 'center',
    marginTop: verticalScale(200),
  },
  title: {
    fontSize: moderateScale(26),
    fontFamily: 'DMSans-Bold',
    textAlign: 'center',
    marginTop: verticalScale(58),
  },
  subtitle: {
    fontSize: moderateScale(16),
    fontFamily: 'DMSans-Regular',
    textAlign: 'center',
    alignSelf: 'center',
    marginTop: verticalScale(38),
    maxWidth: horizontalScale(290),
  },
  buttonContainer: {
    paddingHorizontal: horizontalScale(24),
    alignSelf: 'stretch',
  },
});
