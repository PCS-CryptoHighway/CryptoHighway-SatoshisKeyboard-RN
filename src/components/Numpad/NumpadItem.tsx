import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { COLORS } from '../../theme/colors';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { moderateScale, verticalScale } from '../../utils/metrics';
import { Icon } from '../Icon';

export type NumpadItemData = {
  value: string;
  type?: 'number' | 'action' | 'icon';
};

type NumpadItemProps = {
  value: string;
  type?: 'number' | 'action' | 'icon';
  onPress: (value: string) => void;
};

const NumpadItem = ({ value, type = 'number', onPress }: NumpadItemProps) => {
  const { theme } = useTheme();

  const handlePress = () => {
    onPress(value);
  };

  const isAction = type === 'action';

  const renderContent = () => {
    if (type === 'icon') {
      // Assuming 'backspace' is the main icon used here, or we can pass icon name if needed
      // For now keeping it simple as per original
      return <Icon name="eraser" height={20} width={20} />;
    }

    return (
      <Text
        style={[
          styles.text,
          {
            color: isAction ? COLORS.cyan : COLORS.white,
            fontSize: isAction ? moderateScale(14) : moderateScale(32),
          },
        ]}
      >
        {value}
      </Text>
    );
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        { backgroundColor: type !== 'number' ? COLORS.cyan5 : 'transparent' },
      ]}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      {renderContent()}
    </TouchableOpacity>
  );
};

export default NumpadItem;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: verticalScale(44),
    borderRadius: moderateScale(12),
    margin: 2,
  },
  text: {
    fontFamily: 'Inter-SemiBold',
  },
});
