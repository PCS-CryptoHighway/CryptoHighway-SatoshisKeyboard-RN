import React, { useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Dimensions,
  Pressable,
  ScrollView,
} from 'react-native';
import { Text } from '../../sk/harf/Metin';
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
import { MODULE_REGISTRY, ModuleId } from '../../store/moduleStore';
import { COLORS } from '../../theme/colors';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import ProfileContainer from './ProfileContainer';
import SectionTitle from './SectionTitle';
import SectionItem from './SectionItem';
import Spacer from '../Spacer';
import { SkKabukAnahtari } from '../../sk/kabuk/SkKabukAnahtari';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  TerminalTabParamList,
  MainStackParamList,
} from '../../navigations/types';
import { Icon } from '../Icon';
import { useTerminalStore } from '../../screens/TerminalScreen/store/terminalStore';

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
  const setActiveModule = useTerminalStore(state => state.setActiveModule);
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
        if (moduleId === 'Signal') {
          setActiveModule('signal');
        } else if (moduleId === 'Market') {
          setActiveModule('crypto');
        } else {
          setActiveModule('item');
        }
        navigation.navigate('ModuleMain');
      }
    },
    [close, navigation, setActiveModule],
  );

  const handleNavigateToItems = useCallback(() => {
    close();
    navigation.navigate('Profile', { screen: 'Inventory' });
  }, [close, navigation]);

  const handleNavigateToRefinement = useCallback(() => {
    close();
    navigation.navigate('Profile', { screen: 'Refinement' });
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

            <Spacer height={verticalScale(16)} />

            {/* Kabuk anahtarı — plan §0.3 h.46: iki çekmecenin tepesi (A-10).
                Tek bileşen, tek gerçek (`flagsStore.kabuk`). Classic'in
                geri kalanı DEĞİŞMEDİ. */}
            <SkKabukAnahtari kapanis={close} />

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
                iconName="shopping-cart"
                iconColor={COLORS.white60}
                label={t('sidebar.sections.train.merchant')}
                onPress={() => handleSelectModule('Terminal')}
              />
            </View>

            <Spacer height={verticalScale(24)} />

            {/* Section: Games */}
            <View style={styles.section}>
              <SectionTitle title={t('sidebar.sections.games.title')} />
              <SectionItem
                iconName="chart-circle"
                iconColor={COLORS.white60}
                label={t('sidebar.sections.games.lfa')}
                onPress={() => {
                  close();
                  navigation.navigate('LFA');
                }}
              />
              <SectionItem
                iconName="flash"
                iconColor={COLORS.white60}
                label={t('sidebar.sections.games.rift')}
                locked={true}
                onPress={() => {
                  close();
                  navigation.navigate('ModulePro');
                }}
              />
              <SectionItem
                iconName="chart-tree-line"
                iconColor={COLORS.white60}
                label={t('sidebar.sections.games.fall')}
                locked={true}
                onPress={() => {
                  close();
                  navigation.navigate('ModulePro');
                }}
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
                label={t('sidebar.sections.inventory.refinement', 'Quantum Reforge')}
                onPress={handleNavigateToRefinement}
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
              style={styles.buttonContainer}
              onPress={() => {
                close();
                const {
                  openSubscriptionSheet,
                } = require('../Sheet/SubscriptionBody');
                openSubscriptionSheet();
              }}
            >
              <Icon name="comet" height={20} width={20} />
              <Text style={styles.buttonText}>
                {t('sidebar.sections.purchase')}
              </Text>
            </Pressable>

            {/* Settings Button */}
            <Pressable
              style={[
                styles.buttonContainer,
                { backgroundColor: COLORS.white10 },
              ]}
              onPress={handleNavigateToSettings}
            >
              <Icon name="settings" height={20} width={20} />
              <Text style={[styles.buttonText, { color: COLORS.white }]}>
                {t('sidebar.sections.settings')}
              </Text>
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
  buttonContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: moderateScale(8),
    height: verticalScale(40),
    backgroundColor: COLORS.cyan20,
    gap: horizontalScale(8),
  },
  buttonText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(13),
    color: COLORS.cyan,
  },
});
