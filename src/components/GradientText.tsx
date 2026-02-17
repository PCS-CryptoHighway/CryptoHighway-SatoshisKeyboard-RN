import React, { forwardRef, useMemo } from 'react';
import {
  Text,
  TextProps,
  TextStyle,
  StyleProp,
  StyleSheet,
} from 'react-native';
import MaskedView from '@react-native-masked-view/masked-view';
import LinearGradient from 'react-native-linear-gradient';
import { COLORS } from '../theme/colors';

// Predefined gradient color palettes
export const GRADIENT_PRESETS = {
  // Purple gradient (default)
  purple: [COLORS.purpleStart, COLORS.purpleMid, COLORS.purpleEnd],
  // Neon blue gradient
  neonBlue: [COLORS.neonBlue, COLORS.neonBlue3, COLORS.neonBlue4],
  // Primary teal gradient
  primary: [COLORS.primary, COLORS.primaryActive],
  // Gold/Orange gradient
  gold: [COLORS.secondary, '#FFD700', COLORS.secondary],
  // Success green gradient
  success: [COLORS.success, '#00E676', COLORS.success],
  // Error red gradient
  error: [COLORS.error, '#FF6B6B', COLORS.error],
  // White/Silver gradient
  silver: [COLORS.white, COLORS.white2, COLORS.textMutedDark],
};

export type GradientPreset = keyof typeof GRADIENT_PRESETS;

type GradientTextProps = Omit<TextProps, 'style'> & {
  /** Font size for the text */
  fontSize?: number;
  /** Font family for the text */
  fontFamily?: string;
  /** Gradient direction: 'horizontal' (default) or 'vertical' */
  direction?: 'horizontal' | 'vertical';
  /** Predefined gradient preset name OR custom color array */
  color?: GradientPreset | string[];
  /** Additional style overrides */
  style?: StyleProp<TextStyle>;
  /** Gradient locations (optional, for fine-tuning) */
  locations?: number[];
};

const GradientText = forwardRef<Text, GradientTextProps>(
  (
    {
      children,
      fontSize = 14,
      fontFamily = 'DMSans-Regular',
      direction = 'horizontal',
      color = 'primary',
      style,
      locations,
      ...rest
    },
    ref,
  ) => {
    // Resolve gradient colors from preset or custom array
    const gradientColors = useMemo(() => {
      if (Array.isArray(color)) {
        return color;
      }
      return GRADIENT_PRESETS[color] ?? GRADIENT_PRESETS.purple;
    }, [color]);

    // Calculate start/end based on direction
    const gradientStart =
      direction === 'horizontal' ? { x: 0, y: 0.5 } : { x: 0.5, y: 0 };
    const gradientEnd =
      direction === 'horizontal' ? { x: 1, y: 0.5 } : { x: 0.5, y: 1 };

    // Combine text styles
    const textStyle = useMemo<TextStyle>(
      () => ({
        fontSize,
        fontFamily,
      }),
      [fontSize, fontFamily],
    );

    return (
      <MaskedView
        maskElement={
          <Text ref={ref} {...rest} style={[textStyle, style]}>
            {children}
          </Text>
        }
      >
        <LinearGradient
          colors={gradientColors}
          start={gradientStart}
          end={gradientEnd}
          locations={locations}
        >
          <Text {...rest} style={[textStyle, style, styles.hidden]}>
            {children}
          </Text>
        </LinearGradient>
      </MaskedView>
    );
  },
);

const styles = StyleSheet.create({
  hidden: {
    opacity: 0,
  },
});

export default React.memo(GradientText);
