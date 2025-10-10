import {
  StyleProp,
  StyleSheet,
  TextInput,
  View,
  ViewStyle,
} from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../utils/metrics';
import { useTheme } from '../providers/ThemeProvider/ThemeProvider';
import { COLORS } from '../theme/colors';

type NoteFieldProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  style?: StyleProp<ViewStyle>;
};

export const NoteField = ({
  value,
  onChange,
  placeholder,
  style,
}: NoteFieldProps) => {
  const { theme } = useTheme();
  return (
    <View
      style={[styles.inputContainer, { backgroundColor: COLORS.surfaceDark2 }]}
    >
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        style={[
          styles.input,
          style,
          {
            color: theme.colors.onBackground,
          },
        ]}
        placeholderTextColor={theme.colors.text.muted2}
        multiline={true}
        numberOfLines={3}
        textAlignVertical="top"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  inputContainer: {
    height: verticalScale(50),
    width: horizontalScale(335),
    borderRadius: moderateScale(4),
    paddingHorizontal: horizontalScale(4),
    justifyContent: 'center',
  },
  input: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(12),
    minHeight: verticalScale(50),
  },
});
