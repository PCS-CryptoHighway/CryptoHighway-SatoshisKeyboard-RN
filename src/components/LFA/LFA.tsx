import React, { useEffect, useRef } from 'react';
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

type LFAProps = {
  style?: StyleProp<ViewStyle>;
};

const LFA: React.FC<LFAProps> = ({ style }) => {
  const { theme } = useTheme();
  const setItems = useLFAStore(state => state.setItems);
  const tick = useLFAStore(state => state.tick);
  const cps = useLFAStore(state => state.cps);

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

  return (
    <Pressable
      style={[
        styles.container,
        {
          backgroundColor: '#FFFFFF1A',
          borderColor: '#FFFFFF1A',
          borderWidth: 0.65,
        },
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
    width: horizontalScale(130),
    height: verticalScale(55),
    borderRadius: moderateScale(32),
  },
});
