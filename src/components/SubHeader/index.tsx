import React, { useCallback, useMemo } from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  View,
  StyleProp,
  ViewStyle,
} from 'react-native';

import LeftCard from './LeftCard';
import CurrencyCard from './CurrencyCard';
import Signal from '../../assets/icons/signal.svg';
import Ellipse from '../../assets/icons/ellipse.svg';

import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { useWallet } from '../../hook/profile/profile.hook';
import { useUserItem } from '../../hook/inventory/inventory.hook';
import { ITEM_CODES } from '../../constants/items';
import { usePresence } from '../../hook/usePresence';
import { useCurrentSignal } from '../../hook/signal.hook';
import { yasSatiri } from '../../services/market/pnlYasi';
import { useUnrealizedPnl } from '../../hook/useUnrealizedPnl';
import { formatNumberShort } from '../../utils/price';
import { horizontalScale, verticalScale, dokunmaPayi } from '../../utils/metrics';
import { WalletPool } from '../../services/profile/profile.types';
import { bilinenMetin, cuzdanBakiyesi, kalemMiktari } from '../../sk/sifir/yokluk';
import { p1xKisa, seciliParaDili } from '../../sk/para/sanalDolar';
import { useAppNavigation } from '../../hooks/useAppNavigation';
import { useTerminalStore } from '../../screens/TerminalScreen/store/terminalStore';

type SubHeaderProps = {
  style?: StyleProp<ViewStyle>;
  onCurrencyPress?: (() => void) | null;
  pool?: WalletPool;
  /** Üstte GlobalHeader varken para satırı çizilmez: aynı üç değer iki kez durmasın (X76 R5). */
  paraGizli?: boolean;
};

const SubHeader: React.FC<SubHeaderProps> = ({
  style,
  onCurrencyPress,
  pool,
  paraGizli = false,
}) => {
  const { theme } = useTheme();
  const { navigateTo } = useAppNavigation();
  const setActiveModule = useTerminalStore(s => s.setActiveModule);

  // --- HOOKS ---
  const onlineCount = usePresence();
  const { data: signal } = useCurrentSignal();
  const { data: wallet, isLoading: isWalletLoading } = useWallet();
  const { data: goldItem, isLoading: isGoldLoading } = useUserItem(
    ITEM_CODES.GOLD,
  );
  const { projectedUsd, unrealizedPnlUsd, hasPositions, yas } = useUnrealizedPnl();

  // --- FORMATTERS & HELPERS ---
  const formatBalance = (value?: string | null) => {
    if (!value) return '-';
    return formatNumberShort(value);
  };

  // --- DATA PREPARATION ---

  // 1. Wallet Data
  const usdText = isWalletLoading
    ? '...'
    : bilinenMetin(cuzdanBakiyesi(wallet, pool), b => p1xKisa(b, seciliParaDili()));
  // Bakiye ve projected P1X defteridir (100 P1X = $1) → `p1xKisa`, ham sayı $ diye basılmaz.
  // Okunamazsa 0 değil (RN-okunamaz): okunmadı "—", Gold satırı yok (null) gerçek 0.
  const goldText = isGoldLoading
    ? '...'
    : bilinenMetin(kalemMiktari(goldItem), q => formatBalance(String(q)));

  // 2. uPNL & Projected Data
  const projectedText =
    hasPositions && projectedUsd ? p1xKisa(projectedUsd, seciliParaDili()) : '-';

  // 3. uPNL Color Logic
  const upnlColor = useMemo(() => {
    const val = Number(unrealizedPnlUsd);

    // Geçersiz veya 0 ise standart renk
    if (!hasPositions || isNaN(val) || val === 0) {
      return theme.colors.onBackground;
    }
    // Pozitif -> Primary (Yeşil), Negatif -> Error (Kırmızı)
    return val > 0 ? theme.colors.primary : theme.colors.error;
  }, [unrealizedPnlUsd, hasPositions, theme.colors]);

  // 4. Signal (LTPI) Data
  const { ltpiDisplay, ltpiColor } = useMemo(() => {
    const val = signal?.ltpiValue;
    if (val === undefined || val === null) {
      return { ltpiDisplay: '-', ltpiColor: theme.colors.text.muted2 };
    }

    const prefix = val >= 0 ? '+' : '';
    return {
      ltpiDisplay: `${prefix}${val.toFixed(2)}`,
      ltpiColor: val >= 0 ? theme.colors.primary : theme.colors.error,
    };
  }, [signal?.ltpiValue, theme.colors]);

  // --- HANDLERS ---
  const handleCurrencyPress = useCallback(() => {
    if (onCurrencyPress === null) return; // Disabled
    if (onCurrencyPress) {
      onCurrencyPress();
    } else {
      navigateTo('Profile', { screen: 'Wallet' });
    }
  }, [onCurrencyPress, navigateTo]);

  const isCurrencyDisabled = onCurrencyPress === null;

  return (
    <View style={[styles.container, style]}>
      {/* SOL KISIM: Signal & Online Count */}
      <View style={styles.leftGroup}>
        <LeftCard
          icon={
            <Signal
              fill={ltpiColor}
              width={horizontalScale(13)}
              height={horizontalScale(13)}
            />
          }
          number={ltpiDisplay}
          numberColor={ltpiColor}
          onPress={() => {
            setActiveModule('signal');
            navigateTo('ModuleMain');
          }}
        />
        <LeftCard
          icon={
            <Ellipse
              color={theme.colors.primary}
              width={horizontalScale(8)}
              height={horizontalScale(8)}
            />
          }
          number={onlineCount !== null ? onlineCount.toString() : '-'}
          onPress={() => navigateTo('Leaderboard' as never)}
        />
      </View>

      {/* SAĞ KISIM: Currency Cards */}
      {paraGizli ? null : <TouchableOpacity
        hitSlop={dokunmaPayi(verticalScale(30))}
        style={styles.currencyGroup}
        onPress={handleCurrencyPress}
        activeOpacity={isCurrencyDisabled ? 1 : 0.7}
        disabled={isCurrencyDisabled}
      >
        <CurrencyCard
          style={[
            styles.border,
            { borderRightColor: theme.colors.text.muted2 },
          ]}
          currency="GOLD"
          number={goldText}
          numberColor={theme.colors.secondary}
        />
        <CurrencyCard
          style={[
            styles.border,
            { borderRightColor: theme.colors.text.muted2 },
          ]}
          currency="uPNL"
          number={projectedText}
          numberColor={upnlColor} // Hesaplanan renk
          yasSatiri={yasSatiri(yas)}
        />
        <CurrencyCard currency="USD" number={usdText} />
      </TouchableOpacity>}
    </View>
  );
};

export default React.memo(SubHeader);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    height: verticalScale(30),
  },
  leftGroup: {
    flexDirection: 'row',
    paddingVertical: verticalScale(3),
    gap: horizontalScale(8),
  },
  currencyGroup: {
    flexDirection: 'row',
  },
  border: {
    borderRightWidth: 1,
  },
});
