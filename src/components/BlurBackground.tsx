import React from 'react';
import {
  StyleSheet,
  ViewStyle,
  StyleProp,
  DimensionValue,
  View,
} from 'react-native';
import { BlurView, BlurViewProps } from '@react-native-community/blur';

interface BlurBackgroundProps {
  /** Width of the blur area */
  width?: DimensionValue;
  /** Height of the blur area */
  height?: DimensionValue;
  /** Border radius for shaping (circle, rounded rectangle, etc.) */
  borderRadius?: number;
  /** Blur amount (1-100, default 10) */
  blurAmount?: number;
  /** Blur type */
  blurType?: BlurViewProps['blurType'];
  /** Additional styles for the container */
  style?: StyleProp<ViewStyle>;
  /** Style for the content wrapper (use for flexDirection, gap, etc.) */
  contentStyle?: StyleProp<ViewStyle>;
  /** Children to render on top of blur */
  children?: React.ReactNode;
}

/**
 * BlurBackground - Arka planı blurlayan ara katman component'i
 */
export const BlurBackground: React.FC<BlurBackgroundProps> = ({
  width = '100%',
  height = '100%',
  borderRadius = 0,
  blurAmount = 1,
  blurType = 'dark',
  style,
  contentStyle,
  children,
}) => {
  return (
    <View
      style={[
        styles.wrapper,
        {
          width,
          height,
          borderRadius,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      <BlurView
        style={StyleSheet.absoluteFill}
        blurType={blurType}
        blurAmount={blurAmount}
        reducedTransparencyFallbackColor="rgba(0, 0, 0, 0.5)"
      />
      <View style={[styles.content, contentStyle]}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default BlurBackground;
