import React, { useEffect, useMemo } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { BlurView } from '@react-native-community/blur';
import {
  horizontalScale,
  verticalScale,
  moderateScale,
} from '../../../utils/metrics';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { usePopupStore } from '../../../store/popupStore';
import PopUpContent from './PopUpContent';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { IStoreItem } from '../../../services/store-item/storeItem.types';

type BuyPopUpProps = {
  item: IStoreItem | null;
};

const ENTER_DURATION = 320;
const EXIT_DURATION = 220;

const BuyPopUp = ({ item }: BuyPopUpProps) => {
  const { theme } = useTheme();
  const { setItem } = usePopupStore();

  const opacity = useSharedValue(0);
  const translateY = useSharedValue(60);

  const blurType = useMemo(
    () => (theme.mode === 'dark' ? 'dark' : 'light'),
    [theme.mode],
  );

  // item değiştikçe animasyon tetikle
  useEffect(() => {
    if (item) {
      // açılış
      opacity.value = withTiming(1, {
        duration: ENTER_DURATION,
        easing: Easing.out(Easing.cubic),
      });
      translateY.value = withSpring(0, {
        damping: 18,
        stiffness: 180,
        mass: 0.8,
      });
    } else {
      // kapanış
      opacity.value = withTiming(0, {
        duration: EXIT_DURATION,
        easing: Easing.inOut(Easing.cubic),
      });
      translateY.value = withTiming(60, {
        duration: EXIT_DURATION,
        easing: Easing.inOut(Easing.cubic),
      });
    }
  }, [item, opacity, translateY]);

  const handleClose = () => {
    // sadece store'u temizle, item=null → Modal kendiliğinden kapanacak
    setItem(null);
  };

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: opacity.value * 0.9,
  }));

  const boxStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Modal
      visible={!!item}
      transparent
      animationType="none"
      onRequestClose={handleClose}
    >
      <View style={styles.fill}>
        <Pressable style={styles.fill} onPress={handleClose}>
          <BlurView
            style={StyleSheet.absoluteFill}
            blurType={blurType}
            blurAmount={0.5}
            reducedTransparencyFallbackColor="rgba(0,0,0,0.08)"
          />
          <Animated.View
            pointerEvents="box-none"
            style={[styles.centered, backdropStyle]}
          >
            <Animated.View
              style={[
                styles.box,
                boxStyle,
                {
                  backgroundColor: theme.colors.surfaceVariant,
                  borderRadius: moderateScale(12),
                },
              ]}
            >
              <PopUpContent item={item!} />
            </Animated.View>
          </Animated.View>
        </Pressable>
      </View>
    </Modal>
  );
};

export default BuyPopUp;

const styles = StyleSheet.create({
  fill: { flex: 1 },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  box: {
    width: horizontalScale(284),
    height: verticalScale(231),
  },
});
