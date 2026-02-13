import { View, Text, StyleSheet } from 'react-native';
import Avatar from '../../../../components/Avatar';
import HeaderToggle from './HeaderToggle';
import {
  horizontalScale,
  verticalScale,
  moderateScale,
} from '../../../../utils/metrics';
import HeaderButton from './HeaderButton';
import { usePresence } from '../../../../hook/usePresence';
import { COLORS } from '../../../../theme/colors';
import { useAppNavigation } from '../../../../hooks/useAppNavigation';

// Badge dot component
const BadgeDot = () => <View style={styles.badgeDot} />;

// Online count badge component
const OnlineBadge = ({ count }: { count: number | null }) => {
  if (count === null) return null;

  // Format: 25.546 gibi
  const formatted =
    count >= 1000
      ? (count / 1000).toFixed(3).replace('.', '.')
      : count.toString();

  return (
    <View style={styles.onlineBadge}>
      <Text style={styles.onlineBadgeText}>{formatted}</Text>
    </View>
  );
};

import { useSidebarStore } from '../../../../store/sidebarStore';

const ActivityHeader = () => {
  const onlineCount = usePresence();
  const { navigateTo } = useAppNavigation();
  const openSidebar = useSidebarStore(state => state.open);

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Avatar size={36} onPress={openSidebar} />
        <HeaderToggle />
      </View>
      <View style={styles.headerRow}>
        <HeaderButton
          icon="clock-clockwise"
          onPress={() => navigateTo('LastTransactionScreen')}
        />
        <HeaderButton
          icon="line-chart"
          onPress={() => {}}
          badge={<BadgeDot />}
        />
        <HeaderButton
          icon="cup"
          onPress={() => {
            navigateTo('Leaderboard');
          }}
          badge={<OnlineBadge count={onlineCount} />}
        />
      </View>
    </View>
  );
};

export default ActivityHeader;

const styles = StyleSheet.create({
  container: {
    height: verticalScale(36),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: horizontalScale(16),
  },
  headerRow: {
    flexDirection: 'row',
    gap: horizontalScale(8),
  },
  badgeDot: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.cyan,
  },
  onlineBadge: {
    position: 'absolute',
    bottom: -verticalScale(10),
    right: 0,
    backgroundColor: COLORS.cyan,
    borderRadius: moderateScale(8),
    minWidth: horizontalScale(36),
    height: verticalScale(14),
    alignItems: 'center',
  },
  onlineBadgeText: {
    color: COLORS.black,
    fontSize: moderateScale(10),
    fontWeight: '700',
  },
});
