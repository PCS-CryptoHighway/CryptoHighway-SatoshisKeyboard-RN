import React, { useCallback, useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  FlatList,
  Dimensions,
  StatusBar,
  ViewToken,
  ListRenderItemInfo,
  ImageSourcePropType,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import GradientText from '../../components/GradientText';
import Button from '../../components/Button';
import { AuthParamList } from '../../navigations/types';
import { useRenk } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';
import { moderateScale, verticalScale } from '../../utils/metrics';
import useStyles from './styles';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface PageData {
  image: ImageSourcePropType;
  descriptionKey: string;
}

const PAGES: PageData[] = [
  {
    image: require('../../assets/images/onboarding-1.png'),
    descriptionKey: 'description1',
  },
  {
    image: require('../../assets/images/onboarding-2.png'),
    descriptionKey: 'description2',
  },
  {
    image: require('../../assets/images/onboarding-3.png'),
    descriptionKey: 'description3',
  },
];

type Props = NativeStackScreenProps<AuthParamList, 'Onboarding'>;

const OnboardingScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useTranslation(undefined, { keyPrefix: 'onboarding' });
  const r = useRenk();
  const styles = useStyles();
  const [activeIndex, setActiveIndex] = useState(0);

  const viewabilityConfig = useRef({
    viewAreaCoveragePercentThreshold: 50,
  }).current;

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index != null) {
        setActiveIndex(viewableItems[0].index);
      }
    },
  ).current;

  const handleRegister = useCallback(() => {
    navigation.navigate('Registration', { screen: 'RegEmail' });
  }, [navigation]);

  const handleLogin = useCallback(() => {
    navigation.replace('SignIn', { transition: 'slide_from_right' });
  }, [navigation]);

  const renderPage = useCallback(
    ({ item }: ListRenderItemInfo<PageData>) => (
      <View style={styles.page}>
        <Image source={item.image} style={styles.image} resizeMode="cover" />
        <View style={styles.textContent}>
          <GradientText
            fontSize={moderateScale(34)}
            fontFamily="Inter-Bold"
            color={[r('kimlik', K.h00F5A0), r('kimlik', K.h00D9F5)]}
            style={styles.title}>
            {t('title')}
          </GradientText>
          <Text style={styles.description}>{t(item.descriptionKey)}</Text>
        </View>
      </View>
    ),
    [t, styles, r],
  );

  const keyExtractor = useCallback(
    (_: PageData, index: number) => String(index),
    [],
  );

  const getItemLayout = useCallback(
    (_: ArrayLike<PageData> | null | undefined, index: number) => ({
      length: SCREEN_WIDTH,
      offset: SCREEN_WIDTH * index,
      index,
    }),
    [],
  );

  return (
    <View
      style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      <FlatList
        data={PAGES}
        renderItem={renderPage}
        keyExtractor={keyExtractor}
        getItemLayout={getItemLayout}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        bounces={false}
        style={styles.pageList}
      />

      <View style={styles.bottomSection}>
        <View style={styles.dotsContainer}>
          {PAGES.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, activeIndex === i && styles.dotActive]}
            />
          ))}
        </View>

        <Button
          label={t('register')}
          onPress={handleRegister}
          color={[r('kimlik', K.h00FFE6), r('kimlik', K.dark2)]}
          style={[
            { height: verticalScale(52) },
            { fontFamily: 'Inter-SemiBold', fontSize: moderateScale(16) },
          ]}
        />

        <View style={styles.buttonGap} />

        <Button
          label={t('login')}
          onPress={handleLogin}
          color={['transparent', r('metin', K.white)]}
          style={[
            { height: verticalScale(52) },
            { fontFamily: 'Inter-SemiBold', fontSize: moderateScale(16) },
          ]}
        />
      </View>
    </View>
  );
};

export default React.memo(OnboardingScreen);
