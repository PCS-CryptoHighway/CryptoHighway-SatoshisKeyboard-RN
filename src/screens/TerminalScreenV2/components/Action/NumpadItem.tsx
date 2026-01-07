import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { COLORS } from '../../../../theme/colors';
import { useTheme } from '../../../../providers/ThemeProvider/ThemeProvider';
import { moderateScale, verticalScale } from '../../../../utils/metrics';
import { Icon } from '../../../../components/Icon';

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

  const renderContent = () => {
    if (type === 'icon') {
      return <Icon name="arrow-left-active" height={24} width={24} />;
    }

    const isAction = type === 'action';
    return (
      <Text
        style={[
          styles.text,
          {
            color: theme.colors.text.muted3,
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
      style={styles.container}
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
    backgroundColor: COLORS.surface2,
    alignItems: 'center',
    justifyContent: 'center',
    height: verticalScale(45),
    borderRadius: moderateScale(8),
    margin: 2,
  },
  text: {
    fontFamily: 'Inter-SemiBold',
  },
});
