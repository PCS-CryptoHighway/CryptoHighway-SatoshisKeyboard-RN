import {
  StyleSheet,
  View,
  ViewStyle,
  StyleProp,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import Left from '../assets/icons/left.svg';
import { verticalScale } from '../utils/metrics';

const BackHeader: React.FC<{
  style?: StyleProp<ViewStyle>;
  onPress: () => void;
}> = ({ style, onPress }) => {
  return (
    <Pressable style={[styles.container, style]} onPress={onPress}>
      <Left width={verticalScale(24)} height={verticalScale(24)} />
    </Pressable>
  );
};

export default BackHeader;

const styles = StyleSheet.create({
  container: {
    height: verticalScale(60),
    justifyContent: 'center',
    width: '100%',
  },
});
