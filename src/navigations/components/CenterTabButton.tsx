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
import Silkroad from '../../assets/icons/silkroad.svg';
import CryptoHighway from '../../assets/icons/cryptohighway.svg';
import { triggerFullRefresh } from '../../store/refreshStore';
import LockIcon from '../../assets/icons/password.svg';

type Props = React.ComponentProps<typeof PlatformPressable> & {
  routeName: 'Silkroad' | 'CryptoHighway';
  tabBarHeight?: number;
};

const CenterTabButton: React.FC<Props> = ({
  routeName,
  onPress,
  tabBarHeight = 60,
  children,
  style, // 🔹 style’ı al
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
        name: 'Silkroad',
        icon: (
          <CryptoHighway
            height={verticalScale(18)}
            width={horizontalScale(16)}
            color={theme.colors.onBackground}
          />
        ),
        onPress: () => {
          setOpen(false);
          if (routeName !== 'Silkroad') parent?.replace?.('SilkroadTab');
        },
      },
      {
        name: 'CryptoHighway',
        icon: (
          <CryptoHighway
            height={verticalScale(18)}
            width={horizontalScale(16)}
            color={theme.colors.onBackground}
          />
        ),
        onPress: () => {
          setOpen(false);
          parent?.navigate?.('LockScreen');
        },
      },
    ],
    [parent, routeName],
  );

  const BUTTON_SIZE = verticalScale(56);

  return (
    <>
      <PlatformPressable
        {...rest}
        onPress={(e: any) => {
          // Eğer zaten bu tab aktifse (selected), sayfayı refresh et
          if (isSelected) {
            triggerFullRefresh(routeName);
          }
          onPress?.(e);
        }}
        // onLongPress={(e: any) => {
        //   e?.preventDefault?.();
        //   setOpen(prev => !prev);
        // }}
        // delayLongPress={300} // (opsiyonel) 300ms sonrası uzun basış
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
        {/* 1) KARARTMA: tüm ekran + tab bar dahil */}
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)} />

        {/* 2) İÇERİK (arka planın ÜSTÜNDE): cancel FAB + menü */}
        <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
          {/* CANCEL FAB: tam ortada, tab bar yüksekliğine göre konumlanır */}
          <Pressable
            onPress={() => setOpen(false)}
            hitSlop={10}
            style={[
              styles.cancelFab,
              {
                bottom:
                  verticalScale(32) +
                  (insets.bottom === 0 ? verticalScale(12) : 0),
              },
            ]}
          >
            <TabBarIcon
              focused
              size={24}
              color={theme.colors.onBackground}
              icon="cancel"
            />
          </Pressable>

          {/* MENÜ BALONU: tab barın üstünde, ortalanmış */}
          <View
            style={[
              styles.menuAnchor,
              {
                alignSelf: 'center',
                bottom: verticalScale(tabBarHeight) + moderateScale(16),
              },
            ]}
          >
            <BubbleCard
              width={horizontalScale(253)}
              height={verticalScale(107)}
              fill={COLORS.surfaceDark3}
            >
              <View style={styles.listWrap}>
                {items.map((item, index) => {
                  return (
                    <CenterTabItem
                      key={index}
                      {...item}
                      selected={item.name === routeName}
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
  selected: boolean;
};

const CenterTabItem: React.FC<CenterTabItemProps> = ({
  icon,
  name,
  onPress,
  selected,
}) => {
  const { theme } = useTheme();
  return (
    <TouchableOpacity
      style={[
        styles.centerTabItemContainer,
        { backgroundColor: selected ? COLORS.surfaceDark4 : 'transparent' },
      ]}
      onPress={onPress}
    >
      {icon}
      <Text style={[styles.name, { color: theme.colors.onBackground }]}>
        {name}
      </Text>

      {name === 'CryptoHighway' && (
        <View style={styles.lockIconContainer}>
          <LockIcon
            height={verticalScale(18)}
            width={horizontalScale(12)}
            fill={theme.colors.onBackground}
          />
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  centerItem: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // 🔸 Tüm ekranı karart (tab bar dahil)
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  // 🔸 Cancel FAB tam ekran üstünde, ortalanmış
  cancelFab: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    width: undefined, // genişliği container’dan alıyor (ortalamak için)
    height: moderateScale(44),
  },
  menuAnchor: {
    position: 'absolute',
  },
  listWrap: {
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScale(10),
  },
  centerTabItemContainer: {
    width: horizontalScale(226),
    borderRadius: moderateScale(6),
    paddingVertical: verticalScale(8),
    paddingHorizontal: horizontalScale(10),
    flexDirection: 'row',
    gap: horizontalScale(10),
  },
  lockIconContainer: {
    marginLeft: 'auto',
  },
  name: {
    ...TYPOGRAPHY.caption,
    fontFamily: 'DMSans-Bold',
  },
});
