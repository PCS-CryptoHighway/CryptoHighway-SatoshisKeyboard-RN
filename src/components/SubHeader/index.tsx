import {
  StyleProp,
  StyleSheet,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import React, { useCallback, useMemo } from 'react';
import LeftCard from './LeftCard';
import Signal from '../../assets/icons/signal.svg';
import Ellipse from '../../assets/icons/ellipse.svg';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import CurrencyCard from './CurrencyCard';
import { useWallet } from '../../hook/profile/profile.hook';
import { formatNumberShort } from '../../utils/price';
import { usePresence } from '../../hook/usePresence';
import { SilkroadTabParamList } from '../../navigations/types';
import { useNavigation, NavigationProp } from '@react-navigation/native';
import { useCurrentSignal } from '../../hook/signal.hook';
import { useUnrealizedPnl } from '../../hook/useUnrealizedPnl';

type SubHeaderProps = {
  style?: StyleProp<ViewStyle>;
  /**
   * Currency kartına tıklanınca çalışacak fonksiyon.
   * - undefined: Hiçbir şey yapmaz (disabled)
   * - Fonksiyon: Verilen fonksiyonu çalıştırır
   * - Belirtilmezse: Default olarak Wallet sayfasına gider
   */
  onCurrencyPress?: (() => void) | null;
};

const SubHeader: React.FC<SubHeaderProps> = ({ style, onCurrencyPress }) => {
  const { theme } = useTheme();

  const onlineCount = usePresence();
  const { data: signal } = useCurrentSignal();
  const upnlState = useUnrealizedPnl(true);

  const navigation = useNavigation<NavigationProp<SilkroadTabParamList>>();

  const { data: wallet, isLoading } = useWallet();

  // Loading durumunda kısa placeholder; error'da da '-' gösterelim
  const formatBalance = (value?: string | null) => {
    if (!value) return '-';
    return formatNumberShort(value);
  };

  const usdText = isLoading ? '...' : formatBalance(wallet?.usdBalance);
  const goldText = isLoading ? '...' : formatBalance(wallet?.goldBalance);
  // WS'ten gelen upnl değeri geçerli mi?
  const upnlNumber = useMemo(() => {
    if (
      upnlState.unrealizedPnlUsd === undefined ||
      upnlState.unrealizedPnlUsd === null
    ) {
      return null;
    }
    const n = Number(upnlState.unrealizedPnlUsd);
    return Number.isNaN(n) ? null : n;
  }, [upnlState.unrealizedPnlUsd]);

  const hasUpnl = upnlNumber !== null;

  const projectedText =
    isLoading || !hasUpnl
      ? '-'
      : upnlState.projectedUsd
      ? formatBalance(upnlState.projectedUsd)
      : '-';

  const upnlIsNegative =
    upnlState.unrealizedPnlUsd !== undefined &&
    upnlState.unrealizedPnlUsd !== null &&
    !Number.isNaN(Number(upnlState.unrealizedPnlUsd)) &&
    Number(upnlState.unrealizedPnlUsd) < 0;

  // Renk unRealizedPnl'den, gösterilen değer projectedUsd
  const projectedColor = useMemo(() => {
    if (upnlNumber === null) {
      return theme.colors.text.muted2;
    }
    return upnlNumber < 0 ? theme.colors.error : theme.colors.primary;
  }, [upnlNumber, theme.colors]);

  // LTPI (Long Term Probability Index) değerini formatla (+ veya - prefix ile)
  const ltpiDisplay = useMemo(() => {
    if (signal?.ltpiValue === undefined || signal?.ltpiValue === null) {
      return '-';
    }
    const value = signal.ltpiValue;
    const prefix = value >= 0 ? '+' : '';
    // Backend zaten normalize edilmiş bir skor dönüyor; ekstra çarpma yapmadan göster
    const displayValue = value.toFixed(2);
    return `${prefix}${displayValue}`;
  }, [signal?.ltpiValue]);

  // LTPI değerine göre renk
  const ltpiColor = useMemo(() => {
    if (signal?.ltpiValue === undefined || signal?.ltpiValue === null) {
      return theme.colors.text.muted2;
    }
    return signal.ltpiValue >= 0 ? theme.colors.primary : theme.colors.error;
  }, [signal?.ltpiValue, theme.colors]);

  const handleCurrencyPress = useCallback(() => {
    // null verilmişse hiçbir şey yapma (disabled)
    if (onCurrencyPress === null) return;
    // Fonksiyon verilmişse onu çalıştır
    if (onCurrencyPress) {
      onCurrencyPress();
      return;
    }
    // Default: Wallet'a git
    navigation.navigate('Profile', { screen: 'Wallet' });
  }, [onCurrencyPress, navigation]);

  // Currency kartı disabled mı?
  const isCurrencyDisabled = onCurrencyPress === null;

  return (
    <View style={[styles.container, style]}>
      <View
        style={{
          flexDirection: 'row',
          paddingVertical: verticalScale(3),
          gap: horizontalScale(8),
        }}
      >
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
          onPress={() => navigation.navigate('Signal')}
        />
        <LeftCard
          icon={
            <Ellipse
              fill={theme.colors.primary}
              width={horizontalScale(8)}
              height={horizontalScale(8)}
            />
          }
          number={onlineCount !== null ? onlineCount.toString() : '-'}
          onPress={() => navigation.navigate('Leaderboard')}
        />
      </View>
      <TouchableOpacity
        style={{ flexDirection: 'row' }}
        onPress={handleCurrencyPress}
        activeOpacity={isCurrencyDisabled ? 1 : 0.7}
        disabled={isCurrencyDisabled}
      >
        <CurrencyCard
          style={{
            ...styles.border,
            borderRightColor: theme.colors.text.muted2,
          }}
          currency="GOLD"
          number={goldText}
          numberColor={theme.colors.secondary}
        />
        <CurrencyCard
          style={{
            ...styles.border,
            borderRightColor: theme.colors.text.muted2,
          }}
          currency="uPNL"
          number={projectedText}
          numberColor={
            upnlIsNegative ? theme.colors.error : theme.colors.primary
          }
        />
        <CurrencyCard currency="USD" number={usdText} />
      </TouchableOpacity>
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
  border: {
    borderRightWidth: 1,
  },
});
