import { View, Text, StyleSheet, Pressable } from 'react-native';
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
import { useCurrentSignal } from '../../../TerminalScreen/Contents/SignalContent/hooks/signal.hook';
import { MODULE_REGISTRY } from '../../../../store/moduleStore';
import { useTerminalStore } from '../../../TerminalScreen/store/terminalStore';

const BadgeDot = () => <View style={styles.badgeDot} />;

// LTPI Button component (replaces line-chart)
const LtpiButton = () => {
  const { data: signal } = useCurrentSignal();
  const { navigateTo } = useAppNavigation();
  const setActiveModule = useTerminalStore(state => state.setActiveModule);
  const setAppViewMode = useTerminalStore(state => state.setAppViewMode);

  const handlePress = () => {
    setAppViewMode('game');
    const config = MODULE_REGISTRY.Signal;
    if (config.state === 'locked') {
      navigateTo('LockScreen', {
        title: config.label,
        subtitle: config.lockMessage || '',
      });
      return;
    }
    setActiveModule('signal');
    navigateTo('ModuleMain');
  };

  const ltpiValue = signal?.ltpiValue || 0;
  const formattedValue =
    ltpiValue > 0 ? `+${ltpiValue.toFixed(2)}` : ltpiValue.toFixed(2);
  const textColor =
    ltpiValue > 0
      ? COLORS.tradeBuy
      : ltpiValue < 0
      ? COLORS.tradeSell
      : COLORS.white;

  return (
    <Pressable style={styles.onlineButton} onPress={handlePress}>
      <Text style={[styles.ltpiValue, { color: textColor }]}>
        {formattedValue}
      </Text>
    </Pressable>
  );
};

// Online count button component (replaces the cup icon)
const OnlineUsersButton = ({
  count,
  onPress,
}: {
  count: number | null;
  onPress: () => void;
}) => {
  if (count === null) return null;

  let formatted = count.toString();
  if (count >= 1000000) {
    formatted = Math.round(count / 1000000) + 'M';
  } else if (count >= 10000) {
    formatted = Math.round(count / 1000) + 'K';
  } else if (count >= 1000) {
    formatted = (count / 1000).toFixed(1).replace('.0', '') + 'K';
  }

  return (
    <Pressable style={styles.onlineButton} onPress={onPress}>
      <View style={styles.onlineDot} />
      <Text style={styles.onlineButtonText}>{formatted}</Text>
    </Pressable>
  );
};

import { useSidebarStore } from '../../../../store/sidebarStore';

const ActivityHeader = () => {
  const onlineCount = usePresence();
  const { navigateTo } = useAppNavigation();
  const openSidebar = useSidebarStore(state => state.open);
  const setAppViewMode = useTerminalStore(state => state.setAppViewMode);

  const handleAvatarPress = () => {
    setAppViewMode('game');
    openSidebar();
  };

  const handleLeaderboardPress = () => {
    setAppViewMode('game');
    navigateTo('Leaderboard');
  };

  const handleTransactionPress = () => {
    setAppViewMode('game');
    navigateTo('LastTransactionScreen');
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Avatar size={36} onPress={handleAvatarPress} />
        <LtpiButton />
        <OnlineUsersButton
          count={onlineCount}
          onPress={handleLeaderboardPress}
        />
      </View>
      <View style={styles.headerRow}>
        <HeaderButton
          icon="clock-clockwise"
          onPress={handleTransactionPress}
        />
        <HeaderToggle />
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
  onlineButton: {
    height: verticalScale(36),
    paddingHorizontal: horizontalScale(12),
    borderRadius: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: horizontalScale(6),
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.cyan,
  },
  onlineButtonText: {
    color: COLORS.white,
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Medium',
  },
  ltpiLabel: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Medium',
  },
  ltpiValue: {
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Bold',
  },
});
