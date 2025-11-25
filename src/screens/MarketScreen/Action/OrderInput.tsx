import { View, TextInput, StyleSheet } from 'react-native';
import { COLORS } from '../../../theme/colors';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';

type OrderInputProps = {
  value: string;
  onChange: (value: string) => void;
  enabled: boolean;
};

const OrderInput = ({ value, onChange, enabled }: OrderInputProps) => {
  const { theme } = useTheme();
  return (
    <View
      style={[
        styles.inputContainer,
        { backgroundColor: theme.colors.surfaceVariant },
      ]}
    >
      <TextInput
        editable={enabled}
        value={value}
        onChangeText={onChange}
        style={[styles.input, { color: theme.colors.onBackground }]}
      />
    </View>
  );
};

export default OrderInput;

const styles = StyleSheet.create({
  inputContainer: {
    height: verticalScale(20),
    width: horizontalScale(140),
    borderRadius: moderateScale(4),
    justifyContent: 'center',
  },
  input: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(14),
    textAlign: 'center',
    width: '100%',
    height: '100%',
    padding: 0,
  },
});
