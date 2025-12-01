import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import React from 'react';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

interface UnderlineButtonProps {
  text: string;
  onPress: () => void;
}

const UnderlineButton: React.FC<UnderlineButtonProps> = ({ text, onPress }) => {
  const { theme } = useTheme();

  return (
    <TouchableOpacity onPress={onPress} style={styles.container}>
      <Text
        style={[
          styles.text,
          {
            color: theme.colors.onBackground,
          },
        ]}
      >
        {text}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: verticalScale(8),
    paddingHorizontal: horizontalScale(16),
    alignItems: 'center',
  },
  text: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(10),
    textDecorationLine: 'underline',
  },
});

export default UnderlineButton;
