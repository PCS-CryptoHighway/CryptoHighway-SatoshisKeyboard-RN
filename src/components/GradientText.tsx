import React, { forwardRef, useMemo } from 'react';
import { Text, TextProps, TextStyle, StyleProp } from 'react-native';
import MaskedView from '@react-native-masked-view/masked-view';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../providers/ThemeProvider/ThemeProvider';

type GradientTextProps = Omit<TextProps, 'style'> & {
  style?: StyleProp<TextStyle>;
  colors?: string[];
  start?: { x: number; y: number };
  end?: { x: number; y: number };
  locations?: number[];
};

const GradientText = forwardRef<Text, GradientTextProps>(
  ({ children, style, colors, start, end, locations, ...rest }, ref) => {
    const { theme } = useTheme();

    const gradientColors = useMemo(
      () => colors ?? [theme.colors.onBackground, theme.colors.primary],
      [colors, theme.colors.onBackground, theme.colors.primary],
    );

    const gradientStart = start ?? { x: 0.5, y: 0 };
    const gradientEnd = end ?? { x: 0.5, y: 1 };

    return (
      <MaskedView
        maskElement={
          <Text ref={ref} {...rest} style={style}>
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
          <Text {...rest} style={[style, { opacity: 0 }]}>
            {children}
          </Text>
        </LinearGradient>
      </MaskedView>
    );
  },
);

export default React.memo(GradientText);
