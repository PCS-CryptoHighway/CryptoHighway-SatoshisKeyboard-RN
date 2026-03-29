import { View, Text, StyleSheet, Pressable, TouchableOpacity } from 'react-native';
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
import CurrencyCard from '../../../../components/SubHeader/CurrencyCard';
import { useWallet } from '../../../../hook/profile/profile.hook';
import { useUserItem } from '../../../../hook/inventory/inventory.hook';
import { ITEM_CODES } from '../../../../constants/items';
import { useUnrealizedPnl } from '../../../../hook/useUnrealizedPnl';
import { formatNumberShort } from '../../../../utils/price';
import { getActiveDisplayBalance } from '../../../../utils/balance';
import React, { useMemo } from 'react';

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
      ? '#00B37A'
      : ltpiValue < 0
      ? '#FB2C36'
      : COLORS.white40;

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

// Center currency indicator: GOLD | uPNL | USD
// Colors matched to Signal page palette
const CurrencyIndicator = () => {
  const { navigateTo } = useAppNavigation();
  const { data: wallet, isLoading: isWalletLoading } = useWallet();
  const { data: goldItem, isLoading: isGoldLoading } = useUserItem(ITEM_CODES.GOLD);
  const { projectedUsd, unrealizedPnlUsd, hasPositions } = useUnrealizedPnl();

  const formatBalance = (value?: string | null) => {
    if (!value) return '-';
    return formatNumberShort(value);
  };

  const usdText = isWalletLoading
    ? '...'
    : formatBalance(getActiveDisplayBalance(wallet));
  const goldText = isGoldLoading
    ? '...'
    : formatBalance(String(goldItem?.quantity ?? '0'));
  const projectedText =
    hasPositions && projectedUsd ? formatBalance(projectedUsd) : '-';

  // Signal-matching uPNL color: #00B37A positive, #FB2C36 negative
  const upnlColor = useMemo(() => {
    const val = Number(unrealizedPnlUsd);
    if (!hasPositions || isNaN(val) || val === 0) {
      return COLORS.white40;
    }
    return val > 0 ? '#00B37A' : '#FB2C36';
  }, [unrealizedPnlUsd, hasPositions]);

  return (
    <TouchableOpacity
      style={styles.currencyGroup}
      onPress={() => navigateTo('Profile', { screen: 'Wallet' })}
      activeOpacity={0.7}
    >
      <CurrencyCard
        style={[styles.currencyBorder, styles.currencyCardCompact, { borderRightColor: COLORS.white5 }]}
        currency="GOLD"
        number={goldText}
        currencyColor={COLORS.white40}
        numberColor={COLORS.secondary}
      />
      <CurrencyCard
        style={[styles.currencyBorder, styles.currencyCardCompact, { borderRightColor: COLORS.white5 }]}
        currency="uPNL"
        number={projectedText}
        currencyColor={COLORS.white40}
        numberColor={upnlColor}
      />
      <CurrencyCard
        style={styles.currencyCardCompact}
        currency="USD"
        number={usdText}
        currencyColor={COLORS.white40}
        numberColor={COLORS.white}
      />
    </TouchableOpacity>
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
      {/* LEFT: Avatar + LTPI + Online */}
      <View style={styles.sectionLeft}>
        <Avatar size={28} onPress={handleAvatarPress} />
        <LtpiButton />
        <OnlineUsersButton
          count={onlineCount}
          onPress={handleLeaderboardPress}
        />
      </View>

      {/* CENTER: GOLD | uPNL | USD */}
      <CurrencyIndicator />

      {/* RIGHT: Clock + Toggle */}
      <View style={styles.sectionRight}>
        <HeaderButton
          icon="clock-clockwise"
          onPress={handleTransactionPress}
          size={28}
        />
        <HeaderToggle />
      </View>
    </View>
  );
};

export default ActivityHeader;

const styles = StyleSheet.create({
  container: {
    height: verticalScale(32),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: horizontalScale(10),
  },
  sectionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(4),
    flex: 1,
    flexShrink: 1,
  },
  sectionRight: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: horizontalScale(4),
    flex: 1,
    flexShrink: 1,
  },
  headerRow: {
    flexDirection: 'row',
    gap: horizontalScale(4),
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
    height: verticalScale(28),
    paddingHorizontal: horizontalScale(6),
    borderRadius: 100,
    backgroundColor: '#00000033',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: horizontalScale(3),
  },
  onlineDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#00B37A',
  },
  onlineButtonText: {
    color: COLORS.white40,
    fontSize: moderateScale(10),
    fontFamily: 'Inter-Medium',
  },
  ltpiLabel: {
    fontSize: moderateScale(9),
    fontFamily: 'Inter-Medium',
  },
  ltpiValue: {
    fontSize: moderateScale(10),
    fontFamily: 'Inter-Bold',
  },
  currencyGroup: {
    flexDirection: 'row',
    backgroundColor: '#00000033',
    borderRadius: moderateScale(8),
    overflow: 'hidden',
    marginHorizontal: horizontalScale(4),
    flexShrink: 0,
  },
  currencyCardCompact: {
    height: verticalScale(28),
    paddingHorizontal: horizontalScale(5),
    paddingVertical: verticalScale(2),
    backgroundColor: 'transparent',
  },
  currencyBorder: {
    borderRightWidth: 1,
  },
});
