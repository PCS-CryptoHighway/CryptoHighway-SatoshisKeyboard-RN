import React from 'react';
import { StyleSheet, StyleProp, ViewStyle, Pressable } from 'react-native';
import ClaimButton from './ClaimButton';
import ClickerButton from './ClickerButton';
import OnegetsuIndicator from './OnegetsuIndicator';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';

type LFAProps = {
  style?: StyleProp<ViewStyle>;
};

/**
 * LFA dock: dokunuş → `lfa:action` Normal · ⚡ → Ultimate · 🌙 → Omegatsu.
 * Combo ve otokombo (fire stack'leri) SUNUCUDA işler; burada istemci tick
 * döngüsü yoktur (KARAR 73).
 */
const LFA: React.FC<LFAProps> = () => (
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
