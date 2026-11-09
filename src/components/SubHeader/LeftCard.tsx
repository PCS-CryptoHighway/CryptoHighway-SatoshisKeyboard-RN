import { StyleSheet, Text } from 'react-native';
import { horizontalScale, moderateScale, dokunmaPayi, verticalScale } from '../../utils/metrics';
import React from 'react';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { TYPOGRAPHY } from '../../theme/typography';
import { TouchableOpacity } from 'react-native';
type LeftCardProps = {
  icon: React.ReactNode;
  number: string;
  numberColor?: string;
  onPress?: () => void;
};

const LeftCard: React.FC<LeftCardProps> = ({
  icon,
  number,
  numberColor,
  onPress,
}) => {
  const { theme } = useTheme();
  return (
    <TouchableOpacity
      hitSlop={dokunmaPayi(verticalScale(24))}
      style={[styles.container, { backgroundColor: theme.colors.surface }]}
      onPress={onPress}
    >
      {icon}
      <Text
        style={[styles.text, { color: numberColor ?? theme.colors.onSurface }]}
      >
        {number}
      </Text>
    </TouchableOpacity>
  );
};

export default React.memo(LeftCard);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: horizontalScale(4),
    borderRadius: moderateScale(4),
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(4),
    width: horizontalScale(60),
  },
  text: {
    ...TYPOGRAPHY.caption,
  },
});
