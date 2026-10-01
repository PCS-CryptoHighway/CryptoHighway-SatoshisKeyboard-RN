/**
 * iOS `CustomButton` aynası (A-20): tam genişlik, Inter 16 semibold, dikey 16,
 * köşe 12, `LFAPressStyle` basış küçülmesi. Kapalıyken zemin `rdlGirdi`,
 * mürekkep `colorTextDark` %60 (Pro'da beyaz = tema `metin`).
 */
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTema } from '../../tema';
import { his } from '../../kabuk/his';
import { alfa } from './kimlik';
import { inter, Yazi } from './ortak';

type Props = {
  baslik: string;
  zemin: string;
  murekkep: string;
  onPress: () => void;
  kapali?: boolean;
  testID?: string;
};

export const IosDugme: React.FC<Props> = ({ baslik, zemin, murekkep, onPress, kapali, testID }) => {
  const t = useTema();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!kapali }}
      disabled={kapali}
      onPress={() => {
        his('light');
        onPress();
      }}
      style={({ pressed }) => [styles.dugme, { transform: [{ scale: pressed ? 0.97 : 1 }] }]}
    >
      <View style={[styles.ic, { backgroundColor: kapali ? t.renk.girdi : zemin }]}>
        <Yazi stil={inter(16, 'semibold')} renk={kapali ? alfa(t.renk.metin, 0.6) : murekkep}>
          {baslik}
        </Yazi>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  dugme: { alignSelf: 'stretch' },
  ic: { paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
});
