// src/navigations/components/CenterTabButton.tsx
import React, { useMemo, useState } from 'react';
import { PlatformPressable } from '@react-navigation/elements';
import { useNavigation, useNavigationState } from '@react-navigation/native';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { COLORS } from '../../theme/colors';
import BubbleCard from '../../components/BubbleCard';
import TabBarIcon from './TabBarIcon';
import { TYPOGRAPHY } from '../../theme/typography';
import Terminal from '../../assets/icons/terminal.svg';
import CryptoHighway from '../../assets/icons/cryptohighway.svg';
import LockIcon from '../../assets/icons/password.svg';
import GearIcon from '../../assets/icons/GearSix.svg'; 
import { triggerFullRefresh } from '../../store/refreshStore';

// Icons
import GameIcon from '../../assets/icons/game.svg';
import MarketIcon from '../../assets/icons/market.svg';
import LFAIcon from '../../assets/icons/lfa.svg';
import SwordIcon from '../../assets/icons/DiamondsFour.svg';

type Props = React.ComponentProps<typeof PlatformPressable> & {
  routeName: 'Terminal' | 'CryptoHighway' | 'Market';
  tabBarHeight?: number;
};

type MenuState = 'LOCKED' | 'CONSTRUCTION' | 'ACTIVE';

const CenterTabButton: React.FC<Props> = ({
  routeName,
  onPress,
  tabBarHeight = 60,
  children,
  style,
  ...rest
}) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const nav = useNavigation<any>();
  const parent = nav.getParent?.();

  const isSelected = useNavigationState(
    s => s.routes[s.index]?.name === routeName,
  );

  const [open, setOpen] = useState(false);

  const items = useMemo(
    () => [
      {
        name: 'Terminal',
        state: 'ACTIVE' as MenuState,
        icon: <Terminal height={verticalScale(18)} width={horizontalScale(16)} color={theme.colors.onBackground} />,
        onPress: () => {
          setOpen(false);
          nav.navigate('Terminal'); 
        },
      },
      {
        name: 'CryptoHighway',
        state: 'LOCKED' as MenuState,
        icon: <CryptoHighway height={verticalScale(18)} width={horizontalScale(16)} color={theme.colors.onBackground} />,
        onPress: () => {
          setOpen(false);
          parent?.navigate('LockScreen', { 
            title: 'CryptoHighway', 
            subtitle: "The roads are being paved! We're building a high-speed decentralized trading experience just for you. Get ready to ride the highway of the future." 
          });
        },
      },
      {
        name: 'MergeFall',
        state: 'LOCKED' as MenuState,
        icon: <GameIcon height={verticalScale(18)} width={horizontalScale(16)} color={theme.colors.onBackground} />,
        onPress: () => {
          setOpen(false);
          parent?.navigate('LockScreen', { 
            title: 'MergeFall', 
            subtitle: "The merge is coming! Prepare for a strategic falling puzzle game that will test your reflexes and planning. We're polishing the blocks for the ultimate drop!" 
          });
        },
      },
      {
        name: 'MineRift',
        state: 'LOCKED' as MenuState,
        icon: <MarketIcon height={verticalScale(18)} width={horizontalScale(16)} color={theme.colors.onBackground} />,
        onPress: () => {
          setOpen(false);
          parent?.navigate('LockScreen', { 
            title: 'MineRift', 
            subtitle: "Digging deep into the rift! Our miners are hard at work uncovering gems and resources. A deep mining adventure awaits you soon." 
          });
        },
      },
      {
        name: 'FightArena',
        state: 'LOCKED' as MenuState,
        icon: <SwordIcon height={verticalScale(18)} width={horizontalScale(16)} color={theme.colors.onBackground} />,
        onPress: () => {
          setOpen(false);
          parent?.navigate('LockScreen', { 
            title: 'FightArena', 
            subtitle: "The arena is being prepared for glory! Sharpen your swords and ready your shields. The ultimate battleground for champions is under construction." 
          });
        },
      },
      {
        name: 'LFA',
        state: 'CONSTRUCTION' as MenuState,
        icon: <LFAIcon height={verticalScale(18)} width={horizontalScale(16)} color={theme.colors.onBackground} />,
        onPress: () => {
          setOpen(false);
           parent?.navigate('LockScreen', { 
             title: 'LFA', 
             subtitle: "LFA is currently in the workshop! We're crafting something special here. Check back later to see what we've built for you." 
           });
        },
      },
    ],
    [parent, theme.colors.onBackground],
  );

  const BUTTON_SIZE = verticalScale(56);
  
  const BUBBLE_HEIGHT = verticalScale(312); 
  const BUBBLE_WIDTH = horizontalScale(253);

  return (
    <>
      <PlatformPressable
        {...rest}
        onPress={(e: any) => {
          if (isSelected) triggerFullRefresh(routeName);
          onPress?.(e); 
        }}
        onLongPress={(e: any) => {
          setOpen(true);
        }}
        style={[style as ViewStyle, styles.centerItem]}
        hitSlop={8}
      >
        {open ? (
          <View style={{ width: BUTTON_SIZE, height: BUTTON_SIZE }} />
        ) : (
          children
        )}
      </PlatformPressable>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        {/* BACKDROP */}
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)} />

        {/* CONTAINER */}
        <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
          
          {/* FAKE TAB BAR CONTAINER */}
          <View
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              // TabBar yüksekliğini simüle ediyoruz (70 + safe area)
              height: verticalScale(70) + (insets.bottom === 0 ? verticalScale(15) : insets.bottom),
              backgroundColor: 'transparent',
              alignItems: 'center',
              justifyContent: 'center', // İçindeki butonu dikey ortalar
              paddingBottom: Platform.select({
                 android: insets.bottom === 0 ? verticalScale(15) : insets.bottom,
                 ios: insets.bottom,
              }),
            }}
            pointerEvents="box-none"
          >
            {/* CANCEL BUTTON */}
            <Pressable
              onPress={() => setOpen(false)}
              hitSlop={10}
              style={{
                backgroundColor: COLORS.white,
                height: verticalScale(56),
                width: verticalScale(56),
                borderRadius: verticalScale(56 / 2),
                justifyContent: 'center',
                alignItems: 'center',
                // Floating offset (Yukarı itme)
                marginTop: -verticalScale(26 + 15), 
                
                elevation: 4,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.25,
                shadowRadius: 3.84,
              }}
            >
              <TabBarIcon focused size={24} color={theme.colors.onBackground} icon="cancel" />
            </Pressable>
          </View>

          {/* MENU BUBBLE */}
          <View
            style={[
              styles.menuAnchor,
              {
                 alignSelf: 'center',
                 bottom: verticalScale(tabBarHeight) + moderateScale(16),
              }
            ]}
          >
            <BubbleCard
              width={BUBBLE_WIDTH}
              height={BUBBLE_HEIGHT}
              fill={COLORS.surfaceDark3}
            >
              <View style={styles.listWrap}>
                {items.map((item, index) => {
                  return (
                    <CenterTabItem
                      key={index}
                      {...item}
                      currentDetails={routeName === item.name} 
                    />
                  );
                })}
              </View>
            </BubbleCard>
          </View>
        </View>
      </Modal>
    </>
  );
};

export default React.memo(CenterTabButton);

type CenterTabItemProps = {
  icon: React.ReactNode;
  name: string;
  onPress: () => void;
  state: MenuState;
  currentDetails: boolean;
};

const CenterTabItem: React.FC<CenterTabItemProps> = ({
  icon,
  name,
  onPress,
  state,
  currentDetails,
}) => {
  const { theme } = useTheme();

  return (
    <TouchableOpacity
      style={[
        styles.centerTabItemContainer,
        { backgroundColor: currentDetails ? COLORS.surfaceDark4 : 'transparent' },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.iconWrapper}>{icon}</View>
      <Text style={[styles.name, { color: theme.colors.onBackground }]}>
        {name}
      </Text>

      <View style={styles.statusContainer}>
        {state === 'LOCKED' && (
          <LockIcon height={verticalScale(16)} width={horizontalScale(12)} fill={theme.colors.onBackground} style={{ opacity: 0.6 }} />
        )}
        {state === 'CONSTRUCTION' && (
          <GearIcon height={verticalScale(16)} width={horizontalScale(16)} fill={theme.colors.onBackground} />
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  centerItem: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)', 
  },
  cancelFab: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    height: moderateScale(44),
    zIndex: 999,
  },
  menuAnchor: {
    position: 'absolute',
  },
  listWrap: { 
    width: '100%',
    paddingHorizontal: moderateScale(12),
    paddingTop: moderateScale(12),
    paddingBottom: verticalScale(42), 
    
    gap: verticalScale(4),
  },
  centerTabItemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(10),
    paddingHorizontal: horizontalScale(10),
    borderRadius: moderateScale(8),
  },
  iconWrapper: {
    marginRight: horizontalScale(12),
    alignItems: 'center',
    justifyContent: 'center',
    width: horizontalScale(20),
  },
  statusContainer: {
    marginLeft: 'auto',
  },
  name: {
    ...TYPOGRAPHY.caption,
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(14),
  },
});