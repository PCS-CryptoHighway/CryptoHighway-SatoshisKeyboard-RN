/**
 * Okunurluk halesi (X97 #13; iOS `LFAPlayView.okunurlukHalesi(yaricap:)` L1972–1980).
 *
 * Odanın koyu tonunda (`rdlDerinlik`) radyal tek katman: merkez %85 → kenar 0, dikeyde 0,32 basık.
 * Yazının arkasında, kendi kutusunda; yerleşime girmez, dokunuşu delmez. Gölge DEĞİL
 * (iOS `sicak_yol_guard`: her gölge ayrı ekran dışı geçiş; radyal katman tek geçiş).
 * Koç satırı 130, «COMBO» kademe etiketi 90.
 */
import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useTema } from '../../../tema';

export const HALE_DIKEY_OLCEK = 0.32;
export const HALE_MERKEZ_OPAKLIK = 0.85;
export const KOC_HALE_YARICAP = 130;
export const KOMBO_HALE_YARICAP = 90;

export const OkunurlukHalesi: React.FC<{ yaricap: number; testID?: string }> = ({ yaricap, testID }) => {
  const derinlik = useTema().renk.derinlik;
  const cap = yaricap * 2;
  return (
    <View
      testID={testID}
      pointerEvents="none"
      style={[
        styles.kutu,
        { width: cap, height: cap, marginLeft: -yaricap, marginTop: -yaricap, transform: [{ scaleY: HALE_DIKEY_OLCEK }] },
      ]}
    >
      <Svg width={cap} height={cap}>
        <Defs>
          <RadialGradient id="okunurluk" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={derinlik} stopOpacity={HALE_MERKEZ_OPAKLIK} />
            <Stop offset="1" stopColor={derinlik} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width={cap} height={cap} fill="url(#okunurluk)" />
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  kutu: { position: 'absolute', left: '50%', top: '50%' },
});
