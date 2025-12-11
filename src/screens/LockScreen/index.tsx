import { Image, StyleSheet, Text, View } from 'react-native';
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

type NavigationProp = NativeStackNavigationProp<MainStackParamList>;

const LockScreen: React.FC = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<RouteProp<MainStackParamList, 'LockScreen'>>();
  const title = route.params?.title ?? 'Coming Soon';
  const subtitle =
    route.params?.subtitle ??
    'We’re preparing the CryptoHighway experience for you. This feature will be available very soon.\n Thank you for your patience!';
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
});
