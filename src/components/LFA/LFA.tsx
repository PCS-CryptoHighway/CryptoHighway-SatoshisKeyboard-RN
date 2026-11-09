import React from 'react';
import { StyleSheet, StyleProp, ViewStyle, Pressable, View } from 'react-native';
import ClaimButton from './ClaimButton';
import ClickerButton from './ClickerButton';
import OnegetsuIndicator from './OnegetsuIndicator';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { useRenk } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';

type LFAProps = {
  style?: StyleProp<ViewStyle>;
};

/**
 * LFA dock: dokunuş → `lfa:action` Normal · ⚡ → Ultimate · 🌙 → Omegatsu.
 * Combo ve otokombo (fire stack'leri) SUNUCUDA işler; burada istemci tick
 * döngüsü yoktur (KARAR 73).
 */
const LFA: React.FC<LFAProps> = () => {
  const r = useRenk();
  return (
    <Pressable
      style={[
        styles.container,
        {
          // X76 R8: dock kayan metnin üstünde durur; opak taban yazıyı arkadan geçirmez.
          backgroundColor: r('zemin', K.dark),
          borderColor: '#FFFFFF1A',
          borderWidth: 0.65,
          overflow: 'hidden',
        },
      ]}
    >
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#FFFFFF1A' }]} />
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
