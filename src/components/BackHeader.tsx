import {
  StyleSheet,
  View,
  ViewStyle,
  StyleProp,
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
import { useDokunmaPayi } from '../hook/useDokunmaPayi';

const BackHeader: React.FC<{
  style?: StyleProp<ViewStyle>;
  onPress: () => void;
  title?: string;
  rightComponent?: React.ReactNode;
  paddingHorizontal?: number;
  testID?: string;
}> = ({ style, onPress, title, rightComponent, paddingHorizontal = 0, testID }) => {
  // X94b: basılabilir alan en az 44 dp (görünen boy aynı).
  const payi = useDokunmaPayi();
  return (
    <View style={[styles.container, { paddingHorizontal }, style]}>
      <Pressable style={[styles.leftSection, payi.ustte]} onPress={onPress} testID={testID} accessibilityRole="button" onLayout={payi.onLayout} hitSlop={payi.hitSlop}>
        <Icon name="arrow-left" color={COLORS.white} size={20} />
        {title && <Text style={styles.title}>{title}</Text>}
      </Pressable>
      {rightComponent && <View>{rightComponent}</View>}
    </View>
  );
};

export default BackHeader;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    height: verticalScale(60),
    justifyContent: 'space-between',
    width: '100%',
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(16),
  },
  title: {
    fontSize: moderateScale(20),
    fontFamily: 'Inter-Bold',
    color: COLORS.white,
  },
});
