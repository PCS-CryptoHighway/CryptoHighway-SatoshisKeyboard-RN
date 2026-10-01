import React from 'react';
import { Text, View } from 'react-native';
import Avatar from '../../../../components/Avatar';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../utils/metrics';
import HeaderButton from './HeaderButton';
import { usePresence } from '../../../../hook/usePresence';
import { ekranStili } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';
import { useAppNavigation } from '../../../../hooks/useAppNavigation';
import { useSidebarStore } from '../../../../store/sidebarStore';

const BadgeDot = () => {
  const styles = useStyles();
  return <View style={styles.badgeDot} />;
};

const OnlineBadge = ({ count }: { count: number | null }) => {
  const styles = useStyles();
  if (count === null) return null;

  const formatted = count >= 1000 ? `${(count / 1000).toFixed(3)}K` : count.toString();

  return (
    <View style={styles.onlineBadge}>
      <Text style={styles.onlineBadgeText}>{formatted}</Text>
    </View>
  );
};

const TerminalHeader = () => {
  const styles = useStyles();
  const onlineCount = usePresence();
  const { navigateTo } = useAppNavigation();
  const openSidebar = useSidebarStore(state => state.open);

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Avatar size={36} onPress={openSidebar} />
      </View>

      <View style={styles.headerRow}>
        <HeaderButton
          icon="clock-clockwise"
          onPress={() => navigateTo('LastTransactionScreen')}
        />
        <HeaderButton icon="line-chart" onPress={() => {}} badge={<BadgeDot />} />
        <HeaderButton
          icon="cup"
          onPress={() => navigateTo('Leaderboard')}
          badge={<OnlineBadge count={onlineCount} />}
        />
      </View>
    </View>
  );
};

export default React.memo(TerminalHeader);

const useStyles = ekranStili(r => ({
  container: {
    height: verticalScale(36),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
    backgroundColor: r('vurgu', K.cyan),
  },
  onlineBadge: {
    position: 'absolute',
    bottom: -verticalScale(10),
    right: 0,
    backgroundColor: r('vurgu', K.cyan),
    borderRadius: moderateScale(8),
    minWidth: horizontalScale(36),
    height: verticalScale(14),
    alignItems: 'center',
    zIndex: 1000,
  },
  onlineBadgeText: {
    color: r('vurguUstu', K.black),
    fontSize: moderateScale(10),
    fontWeight: '700',
  },
}));
