import { View, Text, Pressable, TouchableOpacity } from 'react-native';
import Avatar from '../../../../components/Avatar';
import HeaderToggle from './HeaderToggle';
import { horizontalScale, verticalScale, moderateScale, dokunmaPayi } from '../../../../utils/metrics';
import HeaderButton from './HeaderButton';
import { usePresence } from '../../../../hook/usePresence';
import { ekranStili, useRenk } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';
import { useAppNavigation } from '../../../../hooks/useAppNavigation';
import { useCurrentSignal } from '../../../TerminalScreen/Contents/SignalContent/hooks/signal.hook';
import { MODULE_REGISTRY } from '../../../../store/moduleStore';
import { useTerminalStore } from '../../../TerminalScreen/store/terminalStore';
import CurrencyCard from '../../../../components/SubHeader/CurrencyCard';
import { useWallet } from '../../../../hook/profile/profile.hook';
import { useUserItem } from '../../../../hook/inventory/inventory.hook';
import { ITEM_CODES } from '../../../../constants/items';
import { yasSatiri } from '../../../../services/market/pnlYasi';
import { useUnrealizedPnl } from '../../../../hook/useUnrealizedPnl';
import { formatNumberShort } from '../../../../utils/price';
import { bilinenMetin, cuzdanBakiyesi, kalemMiktari } from '../../../../sk/sifir/yokluk';
import { p1xKisa, seciliParaDili } from '../../../../sk/para/sanalDolar';
import React from 'react';
import { useTranslation } from 'react-i18next';

const BadgeDot = () => {
  const styles = useStyles();
  return <View style={styles.badgeDot} />;
};

// LTPI Button component (replaces line-chart)
const LtpiButton = () => {
  const r = useRenk();
  const styles = useStyles();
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
      ? r('kazanc', K.pnlPositive)
      : ltpiValue < 0
      ? r('zarar', K.error)
      : r('solukIkincil', K.white40);

  return (
    <Pressable hitSlop={dokunmaPayi(verticalScale(28))} style={styles.onlineButton} onPress={handlePress}>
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
  const styles = useStyles();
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
    <Pressable hitSlop={dokunmaPayi(verticalScale(28))} style={styles.onlineButton} onPress={onPress}>
      <View style={styles.onlineDot} />
      <Text style={styles.onlineButtonText}>{formatted}</Text>
    </Pressable>
  );
};

// Center currency indicator: GOLD | uPNL | USD
// Colors matched to Signal page palette
const CurrencyIndicator = () => {
  const r = useRenk();
  const styles = useStyles();
  const { navigateTo } = useAppNavigation();
  const { data: wallet, isLoading: isWalletLoading } = useWallet();
  const { data: goldItem, isLoading: isGoldLoading } = useUserItem(ITEM_CODES.GOLD);
  const { t } = useTranslation();
  const { projectedUsd, hasPositions, yas } = useUnrealizedPnl();

  const formatBalance = (value?: string | null) => {
    if (!value) return '-';
    return formatNumberShort(value);
  };

  const usdText = isWalletLoading
    ? '...'
    : bilinenMetin(cuzdanBakiyesi(wallet), b => p1xKisa(b, seciliParaDili()));
  // Bakiye ve projected P1X defteridir (100 P1X = $1) → `p1xKisa`, ham sayı $ diye basılmaz.
  // Okunamazsa 0 değil (RN-okunamaz): okunmadı "—", Gold satırı yok (null) gerçek 0.
  const goldText = isGoldLoading
    ? '...'
    : bilinenMetin(kalemMiktari(goldItem), q => formatBalance(String(q)));
  const projectedText =
    hasPositions && projectedUsd ? p1xKisa(projectedUsd, seciliParaDili()) : '-';

  // X213 · DERSLER KARAR 157: orta hücre öngörülen varlıktır (Server `projectedP1x` = bakiye + Σ teminat + Σ PnL)
  // → etiket «EQUITY» (`header.equity`), sayı aynen; renk nötr (USD hücresi gibi). Kâr/zarar rengi yalnız
  // kâr/zarar sayısında: «uPNL» etiketi ve yön rengi Terminal `UPnlBar`da (gerçekleşmemiş PnL) kalır.

  return (
    <TouchableOpacity
      hitSlop={dokunmaPayi(verticalScale(30))}
      style={styles.currencyGroup}
      onPress={() => navigateTo('Profile', { screen: 'Wallet' })}
      activeOpacity={0.7}
    >
      <CurrencyCard
        style={[styles.currencyBorder, styles.currencyCardCompact, { borderRightColor: r('cizgi', K.white5) }]}
        currency="GOLD"
        number={goldText}
        currencyColor={r('solukIkincil', K.white40)}
        numberColor={r('amber', K.secondary)}
      />
      <CurrencyCard
        style={[styles.currencyBorder, styles.currencyCardCompact, { borderRightColor: r('cizgi', K.white5) }]}
        currency={t('header.equity')}
        number={projectedText}
        currencyColor={r('solukIkincil', K.white40)}
        numberColor={r('metin', K.white)}
        yasSatiri={yasSatiri(yas)}
        />
      <CurrencyCard
        style={styles.currencyCardCompact}
        currency="USD"
        number={usdText}
        currencyColor={r('solukIkincil', K.white40)}
        numberColor={r('metin', K.white)}
      />
    </TouchableOpacity>
  );
};

import { useSidebarStore } from '../../../../store/sidebarStore';

const ActivityHeader = () => {
  const styles = useStyles();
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

const useStyles = ekranStili(r => ({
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
    backgroundColor: r('vurgu', K.cyan),
  },
  onlineButton: {
    height: verticalScale(28),
    paddingHorizontal: horizontalScale(6),
    borderRadius: 100,
    backgroundColor: r('girdi', K.black20),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: horizontalScale(3),
  },
  onlineDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: r('kazanc', K.pnlPositive),
  },
  onlineButtonText: {
    color: r('solukIkincil', K.white40),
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
    backgroundColor: r('girdi', K.black20),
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
}));
