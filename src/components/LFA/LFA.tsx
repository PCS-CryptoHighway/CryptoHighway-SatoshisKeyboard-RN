import React, { useEffect, useMemo, useRef } from 'react';
import { StyleSheet, StyleProp, ViewStyle, Pressable } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { useLFAStore } from '../../store/LFA/LFAStore';
import ClaimButton from './ClaimButton';
import ClickerButton from './ClickerButton';
import OnegetsuIndicator from './OnegetsuIndicator';
import { useEquippedLFAItems } from '../../hook/LFA/lfa.hook';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

const LFA_WIDTH = horizontalScale(160);
const LFA_HEIGHT = verticalScale(60);

type LFAProps = {
  style?: StyleProp<ViewStyle>;
};

const LFA: React.FC<LFAProps> = ({ style }) => {
  const { theme } = useTheme();
  const backgroundColor = theme.colors.onBackground + '1A';
  const setItems = useLFAStore(state => state.setItems);
  const tick = useLFAStore(state => state.tick);
  const cps = useLFAStore(state => state.cps);
  const position = useLFAStore(state => state.position);

  const requestRef = useRef<number | undefined>(undefined);
  const previousTimeRef = useRef<number | undefined>(undefined);
  const cpsRef = useRef<number>(cps);

  // Fetch equipped items from backend
  const { data: equippedItemsData, isLoading } = useEquippedLFAItems();

  // Sync backend items to store
  useEffect(() => {
    if (equippedItemsData?.data) {
      setItems(equippedItemsData.data);
    }
  }, [equippedItemsData, setItems]);

  useEffect(() => {
    cpsRef.current = cps;
  }, [cps]);

  useEffect(() => {
    const animate = (time: number) => {
      if (previousTimeRef.current !== undefined) {
        const deltaTime = (time - previousTimeRef.current) / 1000;
        const currentCps = cpsRef.current;
        const amountToAdd = currentCps * deltaTime;
        tick(amountToAdd);
      }
      previousTimeRef.current = time;
      requestRef.current = requestAnimationFrame(animate);
    };
    requestRef.current = requestAnimationFrame(animate);

    return () => {
      if (requestRef.current !== undefined) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, []);

  const positionStyle = useMemo((): ViewStyle => {
    const offset = (LFA_WIDTH - LFA_HEIGHT) / 2;
    const safeMargin = verticalScale(110);

    switch (position) {
      case 'top-center':
        return {
          top: safeMargin,
          alignSelf: 'center',
        };
      case 'left-center':
        return {
          left: -offset,
          top: '50%',
          marginTop: -LFA_HEIGHT / 2,
          transform: [{ rotate: '90deg' }],
        };
      case 'right-center':
        return {
          right: -offset,
          top: '50%',
          marginTop: -LFA_HEIGHT / 2,
          transform: [{ rotate: '90deg' }],
        };
      case 'bottom-center':
      default:
        return {
          bottom: safeMargin,
          alignSelf: 'center',
        };
    }
  }, [position]);

  return (
    <Pressable
      style={[
        styles.container,
        positionStyle,
        { backgroundColor, borderColor: backgroundColor },
      ]}
    >
      <ClaimButton />
      <ClickerButton />
      <OnegetsuIndicator />
    </Pressable>
  );
};

export default LFA;

export const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    width: horizontalScale(160),
    height: verticalScale(60),
    borderRadius: moderateScale(32),
    position: 'absolute',
    bottom: verticalScale(110),
    right: width / 2 - horizontalScale(160) / 2,
    zIndex: 999,
  },
});
