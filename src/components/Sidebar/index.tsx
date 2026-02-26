import React, { useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Dimensions,
  Pressable,
  ScrollView,
  Text,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Svg, {
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
  Path,
} from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useTranslation } from 'react-i18next';
import {
  useNavigation,
  CompositeNavigationProp,
} from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSidebarStore } from '../../store/sidebarStore';
import {
  useModuleStore,
  MODULE_REGISTRY,
  ModuleId,
} from '../../store/moduleStore';
import { COLORS } from '../../theme/colors';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import ProfileContainer from './ProfileContainer';
import SectionTitle from './SectionTitle';
import SectionItem from './SectionItem';
import Spacer from '../Spacer';
import GradientText from '../GradientText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  TerminalTabParamList,
  MainStackParamList,
} from '../../navigations/types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// 314 / 393 ≈ 80%
const SIDEBAR_WIDTH_PERCENT = 80;
const SIDEBAR_WIDTH = (SCREEN_WIDTH * SIDEBAR_WIDTH_PERCENT) / 100;

// Spring config for smooth animations
const SPRING_CONFIG = {
  damping: 20,
  stiffness: 200,
  mass: 0.5,
};

type SidebarNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<TerminalTabParamList>,
  NativeStackNavigationProp<MainStackParamList>
>;

const Sidebar = () => {
  const { t } = useTranslation();
  const { isOpen, close } = useSidebarStore();
  const navigation = useNavigation<SidebarNavigationProp>();
  const setSelectedModule = useModuleStore(state => state.setSelectedModule);
  const insets = useSafeAreaInsets();

  // Minimum padding değerleri (emülatör için fallback)
  const topPadding = Math.max(insets.top, verticalScale(16));
  const bottomPadding = Math.max(insets.bottom, verticalScale(16));

  // Shared values for animations
  const translateX = useSharedValue(-SIDEBAR_WIDTH);
  const startX = useSharedValue(0);

  // Handle open/close state changes
  useEffect(() => {
    if (isOpen) {
      translateX.value = withSpring(0, SPRING_CONFIG);
    } else {
      translateX.value = withSpring(-SIDEBAR_WIDTH, SPRING_CONFIG);
    }
  }, [isOpen, translateX]);

  // Pan gesture handlers - running on JS thread
  const handleGestureStart = useCallback(() => {
    startX.value = translateX.value;
  }, [startX, translateX]);

  const handleGestureUpdate = useCallback(
    (translationX: number) => {
      const newValue = startX.value + translationX;
      translateX.value = Math.max(-SIDEBAR_WIDTH, Math.min(0, newValue));
    },
    [startX, translateX],
  );

  const handleGestureEnd = useCallback(
    (translationX: number, velocityX: number) => {
      const shouldClose =
        translateX.value < -SIDEBAR_WIDTH * 0.3 || velocityX < -500;

      if (shouldClose) {
        close();
      } else {
        translateX.value = withSpring(0, SPRING_CONFIG);
      }
    },
    [translateX, close],
  );

  // Navigation handlers
  const handleNavigateToWallet = useCallback(() => {
    close();
    navigation.navigate('Profile', { screen: 'Wallet' });
  }, [close, navigation]);

  const handleNavigateToActivity = useCallback(() => {
    close();
    navigation.navigate('Activity');
  }, [close, navigation]);

  const handleSelectModule = useCallback(
    (moduleId: ModuleId) => {
      const config = MODULE_REGISTRY[moduleId];
      if (config.state === 'locked') {
        close();
        navigation.navigate('LockScreen', {
          title: config.label,
          subtitle: config.lockMessage,
        });
      } else {
        close();
        setSelectedModule(moduleId);
        navigation.navigate('ModuleMain');
      }
    },
    [close, navigation, setSelectedModule],
  );

  const handleNavigateToItems = useCallback(() => {
    close();
    navigation.navigate('Profile', { screen: 'ProfileScreen' });
  }, [close, navigation]);

  const handleNavigateToSettings = useCallback(() => {
    close();
    navigation.navigate('Profile', { screen: 'Settings' });
  }, [close, navigation]);

  // Pan gesture for swipe to close - runs on JS thread
  const panGesture = Gesture.Pan()
    .onStart(() => handleGestureStart())
    .onUpdate(event => handleGestureUpdate(event.translationX))
    .onEnd(event => handleGestureEnd(event.translationX, event.velocityX))
    .runOnJS(true);

  // Animated styles for sidebar
  const sidebarAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value }],
    };
  });

  // Animated styles for backdrop
  const backdropAnimatedStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [-SIDEBAR_WIDTH, 0],
      [0, 0.5],
      Extrapolation.CLAMP,
    );
    return {
      opacity,
    };
  });

  // Animated style for pointer events
  const containerAnimatedStyle = useAnimatedStyle(() => {
    return {
      pointerEvents: translateX.value > -SIDEBAR_WIDTH + 10 ? 'auto' : 'none',
    };
  });

  return (
    <Animated.View style={[styles.container, containerAnimatedStyle]}>
      {/* Backdrop */}
      <Animated.View style={[styles.backdrop, backdropAnimatedStyle]}>
        <Pressable style={styles.backdropPressable} onPress={close} />
      </Animated.View>

      {/* Sidebar with gesture */}
      <GestureDetector gesture={panGesture}>
        <Animated.View style={[styles.sidebar, sidebarAnimatedStyle]}>
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={[
              styles.scrollContent,
              { paddingTop: topPadding },
            ]}
            showsVerticalScrollIndicator={false}
          >
            {/* Profile Container */}
            <ProfileContainer />

            <Spacer height={verticalScale(24)} />

            {/* Section: Account */}
            <View style={styles.section}>
              <SectionTitle title={t('sidebar.sections.account.title')} />
              <SectionItem
                iconName="wallet-bold"
                iconColor={COLORS.white60}
                label={t('sidebar.sections.account.wallet')}
                onPress={handleNavigateToWallet}
              />
              <SectionItem
                iconName="flash"
                iconColor={COLORS.white60}
                label={t('sidebar.sections.account.signals')}
                onPress={() => handleSelectModule('Signal')}
              />
              <SectionItem
                iconName="chart-tree-line"
                iconColor={COLORS.white60}
                label={t('sidebar.sections.account.activity')}
                onPress={handleNavigateToActivity}
              />
            </View>

            <Spacer height={verticalScale(24)} />

            {/* Section: Train */}
            <View style={styles.section}>
              <SectionTitle title={t('sidebar.sections.train.title')} />
              <SectionItem
                iconName="swap"
                iconColor={COLORS.white60}
                label={t('sidebar.sections.train.crypto')}
                onPress={() => handleSelectModule('Market')}
              />
              <SectionItem
                iconName="chart-circle"
                iconColor={COLORS.white60}
                label={t('sidebar.sections.train.lfa')}
                onPress={() => handleSelectModule('LFA')}
              />
            </View>

            <Spacer height={verticalScale(24)} />

            {/* Section: Games */}
            <View style={styles.section}>
              <SectionTitle title={t('sidebar.sections.games.title')} />
              <SectionItem
                iconName="wallet-bold"
                iconColor={COLORS.white60}
                label={t('sidebar.sections.games.terminal')}
                onPress={() => handleSelectModule('Terminal')}
              />
              <SectionItem
                iconName="store"
                label={t('sidebar.sections.games.rift')}
                onPress={() => handleSelectModule('MineRift')}
                locked
              />
              <SectionItem
                iconName="flash"
                iconColor={COLORS.white60}
                label={t('sidebar.sections.games.fall')}
                onPress={() => handleSelectModule('MergeFall')}
              />
            </View>

            <Spacer height={verticalScale(24)} />

            {/* Section: Inventory */}
            <View style={styles.section}>
              <SectionTitle title={t('sidebar.sections.inventory.title')} />
              <SectionItem
                iconName="wallet-bold"
                iconColor={COLORS.white60}
                label={t('sidebar.sections.inventory.items')}
                onPress={handleNavigateToItems}
              />
              <SectionItem
                iconName="flash"
                iconColor={COLORS.white60}
                label={t('sidebar.sections.inventory.nfts')}
                onPress={() => handleSelectModule('NFTs')}
                locked
              />
            </View>
          </ScrollView>

          {/* Bottom Buttons */}
          <View
            style={[
              styles.bottomButtonsContainer,
              { paddingBottom: bottomPadding },
            ]}
          >
            {/* Purchase Button with Gradient Border */}
            <Pressable
              style={styles.purchaseButtonWrapper}
              onPress={() => {
                close();
                const {
                  openSubscriptionSheet,
                } = require('../Sheet/SubscriptionBody');
                openSubscriptionSheet();
              }}
            >
              <LinearGradient
                colors={['#32D77E', '#0E7471']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.purchaseButtonGradientBorder}
              >
                <View style={styles.purchaseButtonInner}>
                  {/* Star Icon with Gradient */}
                  <Svg width={16} height={16} viewBox="0 0 24 24">
                    <Defs>
                      <SvgLinearGradient
                        id="starGrad"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="0"
                      >
                        <Stop offset="0" stopColor="#32D77E" />
                        <Stop offset="1" stopColor="#0E7471" />
                      </SvgLinearGradient>
                    </Defs>
                    <Path
                      d="M22.4225 9.11813C22.3287 8.82987 22.1517 8.57581 21.9138 8.38796C21.6759 8.20011 21.3877 8.08687 21.0856 8.0625L15.5543 7.61625L13.4187 2.45156C13.3032 2.17014 13.1066 1.92942 12.854 1.76C12.6013 1.59059 12.304 1.50013 11.9998 1.50013C11.6956 1.50013 11.3983 1.59059 11.1456 1.76C10.893 1.92942 10.6964 2.17014 10.5809 2.45156L8.44714 7.61531L2.91308 8.0625C2.61043 8.0881 2.32207 8.20244 2.08412 8.39119C1.84617 8.57995 1.66921 8.83473 1.57542 9.12362C1.48163 9.4125 1.47517 9.72264 1.55686 10.0152C1.63855 10.3077 1.80475 10.5696 2.03464 10.7681L6.25339 14.4084L4.96808 19.8516C4.8962 20.1473 4.9138 20.4577 5.01865 20.7434C5.1235 21.0291 5.31087 21.2772 5.55698 21.4562C5.80309 21.6352 6.09684 21.737 6.40093 21.7488C6.70503 21.7605 7.00576 21.6817 7.26496 21.5222L11.9993 18.6084L16.7365 21.5222C16.9958 21.6798 17.2959 21.7571 17.5991 21.7445C17.9022 21.7318 18.1949 21.6298 18.4401 21.4512C18.6854 21.2726 18.8724 21.0254 18.9774 20.7407C19.0825 20.4561 19.101 20.1467 19.0306 19.8516L17.7406 14.4075L21.9593 10.7672C22.1911 10.569 22.3588 10.3065 22.4412 10.013C22.5237 9.7194 22.5172 9.40797 22.4225 9.11813ZM20.9843 9.63094L16.4187 13.5684C16.3146 13.6582 16.2371 13.7748 16.1948 13.9056C16.1525 14.0364 16.1469 14.1763 16.1787 14.31L17.5737 20.1975C17.5773 20.2056 17.5777 20.2148 17.5747 20.2232C17.5717 20.2316 17.5657 20.2385 17.5578 20.2425C17.5409 20.2556 17.5362 20.2528 17.5221 20.2425L12.3921 17.0878C12.274 17.0152 12.138 16.9767 11.9993 16.9767C11.8606 16.9767 11.7247 17.0152 11.6065 17.0878L6.47652 20.2444C6.46246 20.2528 6.45871 20.2556 6.44089 20.2444C6.43298 20.2403 6.42692 20.2334 6.42395 20.2251C6.42099 20.2167 6.42135 20.2075 6.42496 20.1994L7.81996 14.3119C7.85175 14.1781 7.84618 14.0382 7.80385 13.9075C7.76153 13.7767 7.68407 13.6601 7.57996 13.5703L3.01433 9.63281C3.00308 9.62344 2.99277 9.615 3.00214 9.58594C3.01152 9.55688 3.01902 9.56063 3.03308 9.55875L9.02558 9.075C9.16303 9.06321 9.29456 9.01374 9.40571 8.93203C9.51686 8.85033 9.60332 8.73954 9.65558 8.61188L11.9637 3.02344C11.9712 3.0075 11.974 3 11.9965 3C12.019 3 12.0218 3.0075 12.0293 3.02344L14.3431 8.61188C14.3958 8.73959 14.4828 8.85025 14.5945 8.93165C14.7062 9.01304 14.8382 9.062 14.9759 9.07313L20.9684 9.55688C20.9825 9.55688 20.9909 9.55688 20.9993 9.58406C21.0078 9.61125 20.9993 9.62156 20.9843 9.63094Z"
                      fill="url(#starGrad)"
                    />
                  </Svg>
                  <GradientText
                    fontSize={12}
                    fontFamily="Inter-SemiBold"
                    color={['#32D77E', '#0E7471']}
                  >
                    Purchase
                  </GradientText>
                </View>
              </LinearGradient>
            </Pressable>

            {/* Settings Button */}
            <Pressable
              style={styles.settingsButton}
              onPress={handleNavigateToSettings}
            >
              <Svg width={16} height={16} viewBox="0 0 22 20" fill="none">
                <Path
                  d="M11.0001 5.49998C10.11 5.49998 9.24001 5.7639 8.49999 6.25837C7.75997 6.75284 7.18319 7.45564 6.8426 8.27791C6.502 9.10017 6.41289 10.005 6.58652 10.8779C6.76016 11.7508 7.18874 12.5526 7.81808 13.182C8.44741 13.8113 9.24924 14.2399 10.1221 14.4135C10.9951 14.5871 11.8999 14.498 12.7221 14.1574C13.5444 13.8168 14.2472 13.2401 14.7417 12.5C15.2361 11.76 15.5001 10.89 15.5001 9.99998C15.4988 8.80689 15.0243 7.66302 14.1807 6.81937C13.337 5.97573 12.1931 5.50122 11.0001 5.49998ZM11.0001 13C10.4067 13 9.82669 12.824 9.33335 12.4944C8.84 12.1647 8.45548 11.6962 8.22842 11.148C8.00135 10.5999 7.94194 9.99665 8.0577 9.41471C8.17346 8.83277 8.45918 8.29822 8.87874 7.87866C9.29829 7.4591 9.83284 7.17338 10.4148 7.05763C10.9967 6.94187 11.5999 7.00128 12.1481 7.22834C12.6963 7.45541 13.1648 7.83992 13.4945 8.33327C13.8241 8.82662 14.0001 9.40664 14.0001 9.99998C14.0001 10.7956 13.684 11.5587 13.1214 12.1213C12.5588 12.6839 11.7957 13 11.0001 13ZM21.3069 8.05092C21.286 7.94531 21.2427 7.84543 21.1797 7.75807C21.1168 7.67072 21.0358 7.59793 20.9422 7.54467L18.1457 5.95092L18.1344 2.79904C18.1341 2.6905 18.1102 2.58331 18.0644 2.4849C18.0186 2.38649 17.952 2.29919 17.8691 2.22904C16.8547 1.37095 15.6865 0.713357 14.4266 0.291232C14.3274 0.257651 14.2223 0.245223 14.1179 0.25475C14.0136 0.264276 13.9125 0.295546 13.821 0.346545L11.0001 1.92342L8.17631 0.343732C8.08476 0.292446 7.98348 0.260941 7.87899 0.251251C7.77451 0.241562 7.66916 0.253905 7.56974 0.287482C6.31082 0.712692 5.14395 1.37279 4.13099 2.23279C4.04828 2.30284 3.98172 2.38999 3.93592 2.48823C3.89012 2.58647 3.86616 2.69347 3.86568 2.80186L3.85162 5.95654L1.05506 7.55029C0.961495 7.60356 0.880498 7.67634 0.81757 7.7637C0.754643 7.85105 0.711259 7.95093 0.690369 8.05654C0.434428 9.34268 0.434428 10.6667 0.690369 11.9528C0.711259 12.0584 0.754643 12.1583 0.81757 12.2456C0.880498 12.333 0.961495 12.4058 1.05506 12.459L3.85162 14.0528L3.86287 17.2047C3.86321 17.3132 3.88711 17.4204 3.93291 17.5188C3.97872 17.6172 4.04534 17.7045 4.12818 17.7747C5.14262 18.6328 6.31083 19.2904 7.57068 19.7125C7.66989 19.7461 7.77504 19.7585 7.87935 19.749C7.98366 19.7394 8.08482 19.7082 8.17631 19.6572L11.0001 18.0765L13.8238 19.6562C13.9356 19.7185 14.0615 19.7508 14.1894 19.75C14.2713 19.75 14.3527 19.7367 14.4304 19.7106C15.6891 19.286 16.856 18.6265 17.8691 17.7672C17.9518 17.6971 18.0184 17.61 18.0642 17.5117C18.11 17.4135 18.134 17.3065 18.1344 17.1981L18.1485 14.0434L20.9451 12.4497C21.0386 12.3964 21.1196 12.3236 21.1825 12.2363C21.2455 12.1489 21.2889 12.049 21.3097 11.9434C21.5643 10.6583 21.5633 9.33566 21.3069 8.05092ZM19.9007 11.3237L17.2222 12.8472C17.1049 12.9139 17.0077 13.0111 16.941 13.1284C16.8866 13.2222 16.8294 13.3215 16.7713 13.4153C16.6969 13.5335 16.6573 13.6703 16.6569 13.81L16.6429 16.8334C15.9229 17.3988 15.1209 17.8509 14.2644 18.174L11.5626 16.6684C11.4504 16.6064 11.3242 16.5741 11.196 16.5747H11.1782C11.0647 16.5747 10.9504 16.5747 10.8369 16.5747C10.7028 16.5713 10.5701 16.6037 10.4526 16.6684L7.74881 18.1778C6.89053 17.8571 6.08627 17.4072 5.36381 16.8437L5.35349 13.825C5.35303 13.685 5.31341 13.548 5.23912 13.4294C5.18099 13.3356 5.12381 13.2419 5.07037 13.1425C5.00411 13.0233 4.90695 12.9242 4.78912 12.8556L2.10787 11.3284C1.96912 10.4507 1.96912 9.55672 2.10787 8.67904L4.78162 7.15279C4.89897 7.08607 4.99614 6.9889 5.06287 6.87154C5.11724 6.77779 5.17443 6.67842 5.23256 6.58467C5.30696 6.46644 5.34659 6.32967 5.34693 6.18998L5.36099 3.16654C6.08093 2.60118 6.88299 2.14909 7.73943 1.82592L10.4376 3.33154C10.555 3.39663 10.6877 3.42901 10.8219 3.42529C10.9354 3.42529 11.0497 3.42529 11.1632 3.42529C11.2973 3.42865 11.43 3.39629 11.5476 3.33154L14.2513 1.82217C15.1096 2.14286 15.9138 2.59274 16.6363 3.15623L16.6466 6.17498C16.6471 6.31495 16.6867 6.45199 16.761 6.57061C16.8191 6.66436 16.8763 6.75811 16.9297 6.85748C16.996 6.97665 17.0932 7.07575 17.211 7.14436L19.8922 8.67155C20.0328 9.54989 20.0344 10.4449 19.8969 11.3237H19.9007Z"
                  fill={COLORS.sectionTitle}
                />
              </Svg>
              <Text style={styles.settingsButtonText}>Settings</Text>
            </Pressable>
          </View>
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
};

export default Sidebar;

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000000',
  },
  backdropPressable: {
    flex: 1,
  },
  sidebar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: SIDEBAR_WIDTH,
    backgroundColor: COLORS.surface2,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: verticalScale(16),
  },
  section: {
    paddingHorizontal: horizontalScale(16),
    gap: verticalScale(8),
  },
  bottomButtonsContainer: {
    flexDirection: 'row',
    paddingHorizontal: horizontalScale(16),
    paddingTop: verticalScale(8),
    gap: horizontalScale(8),
  },
  purchaseButtonWrapper: {
    flex: 1,
    height: 43,
  },
  purchaseButtonGradientBorder: {
    flex: 1,
    borderRadius: 8,
    padding: 1,
  },
  purchaseButtonInner: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: horizontalScale(6),
    backgroundColor: COLORS.surface2,
    borderRadius: 7,
  },
  settingsButton: {
    flex: 1,
    height: 43,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: horizontalScale(6),
    backgroundColor: COLORS.black3,
    borderRadius: 8,
  },
  settingsButtonText: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    color: COLORS.sectionTitle,
  },
});
