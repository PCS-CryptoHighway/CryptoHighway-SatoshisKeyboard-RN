// SilkroadBubble.tsx
import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

type Props = {
  width: number;
  height: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  style?: ViewStyle;
  children?: React.ReactNode; // içeriği üstte göstermek için
};

/**
 * Figma'dan gelen notch’lu kart (birebir path).
 * Ölçekleme için viewBox kullanır; içerik overlay olarak eklenir.
 */
export default function SilkroadBubble({
  width,
  height,
  fill = '#404040',
  stroke,
  strokeWidth = 0,
  style,
  children,
}: Props) {
  return (
    <View style={[{ width, height }, style]}>
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 253 107"
        preserveAspectRatio="none" // verilen en-boy'a orantısız da esneyebilir
      >
        <Path
          d="M253 95C253 101.627 247.627 107 241 107H183C146 107 160.115 80.4912 126 80.4912C91.885 80.4912 105.999 107 66.5 107H12C5.37258 107 0 101.627 0 95V12C0 5.37258 5.37258 0 12 0H241C247.627 0 253 5.37258 253 12V95Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={stroke ? strokeWidth : 0}
        />
      </Svg>

      {/* İçerik katmanı (liste vb.) */}
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    position: 'absolute',
    inset: 0,
    alignItems: 'center',
    // istersen padding verebilirsin:
    // paddingHorizontal: 12,
    // paddingTop: 10,
  },
});
