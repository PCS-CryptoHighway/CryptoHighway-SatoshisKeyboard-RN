import React, { useEffect, useRef } from 'react';
import { StyleSheet, StyleProp, ViewStyle, Pressable } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { useLFAStore } from '../../store/LFA/LFAStore';
import ClaimButton from './ClaimButton';
import ClickerButton from './ClickerButton';
import OnegetsuIndicator from './OnegetsuIndicator';
import { useLFAGameItems } from '../../hook/LFA/lfa.hook';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

type LFAProps = {
  style?: StyleProp<ViewStyle>;
};

const LFA: React.FC<LFAProps> = ({ style }) => {
  const { theme } = useTheme();
  const backgroundColor = theme.colors.onBackground + '1A';
  const setItems = useLFAStore(state => state.setItems);
  const tick = useLFAStore(state => state.tick);
  const cps = useLFAStore(state => state.cps);

  const requestRef = useRef<number | undefined>(undefined);
  const previousTimeRef = useRef<number | undefined>(undefined);
  const cpsRef = useRef<number>(cps);

  const { data: inventoryData, isLoading } = useLFAGameItems();

  useEffect(() => {
    if (inventoryData?.data) {
      setItems(inventoryData.data);
    }
  }, [inventoryData, setItems]);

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

  const handleComboBarSettings = () => {
    console.log('Open combo bar settings modal...');
  };

  return (
    <Pressable
      style={[
        styles.container,
        { backgroundColor, borderColor: backgroundColor },
        style,
      ]}
      onLongPress={handleComboBarSettings}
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
