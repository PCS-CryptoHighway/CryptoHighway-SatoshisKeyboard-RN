import {
  StyleSheet,
  View,
  ViewStyle,
  StyleProp,
  TouchableOpacity,
  Pressable,
  Text,
} from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../utils/metrics';
import { COLORS } from '../theme/colors';
import { Icon } from './Icon';

const BackHeader: React.FC<{
  style?: StyleProp<ViewStyle>;
  onPress: () => void;
  title?: string;
}> = ({ style, onPress, title }) => {
  return (
    <Pressable style={[styles.container, style]} onPress={onPress}>
      <Icon name="arrow-left" color={COLORS.white} size={20} />
      {title && <Text style={styles.title}>{title}</Text>}
    </Pressable>
  );
};

export default BackHeader;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    height: verticalScale(60),
    justifyContent: 'flex-start',
    gap: horizontalScale(16),
    width: '100%',
  },
  title: {
    fontSize: moderateScale(18),
    fontFamily: 'Inter-Bold',
    color: COLORS.white,
  },
});
