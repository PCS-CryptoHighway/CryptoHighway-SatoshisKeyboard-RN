import React from 'react';
import { Text } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { TYPOGRAPHY } from '../../theme/typography';

type LabelPosition = 'beside-icon' | 'below-icon';

type TabBarLabelProps = {
  focused: boolean;
  color: string; // React Navigation'dan gelir (active/inactive tint)
  position: LabelPosition;
  children: React.ReactNode;
};

const TabBarLabel: React.FC<TabBarLabelProps> = ({
  focused,
  color,
  children,
}) => {
  const baseStyle = focused
    ? { ...TYPOGRAPHY.caption, fontFamily: 'DMSans-Bold' }
    : TYPOGRAPHY.caption;

  return (
    <Text
      numberOfLines={1}
      style={[
        baseStyle,
        {
          color,
          includeFontPadding: false,
          lineHeight:
            typeof baseStyle.fontSize === 'number'
              ? baseStyle.fontSize
              : undefined,
        },
      ]}
    >
      {children}
    </Text>
  );
};

export default TabBarLabel;
