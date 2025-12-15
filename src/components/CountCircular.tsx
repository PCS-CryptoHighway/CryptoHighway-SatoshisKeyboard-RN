import { View, Text, StyleSheet, Modal } from 'react-native';
import { useTheme } from '../providers/ThemeProvider/ThemeProvider';
import { horizontalScale, moderateScale } from '../utils/metrics';

type CountCircularProps = {
  count: number;
};

export const CountCircular = ({ count }: CountCircularProps) => {
  const { theme } = useTheme();
  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.text.muted2 }]}
    >
      <Text style={[styles.text, { color: theme.colors.onBackground }]}>
        {count}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: horizontalScale(30),
    height: horizontalScale(30),
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 100,
    flexShrink: 0,
  },
  text: {
    fontSize: moderateScale(16),
    fontFamily: 'DMSans-Medium',
  },
});
