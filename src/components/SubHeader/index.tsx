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

  const navigation = useNavigation<NavigationProp<SilkroadTabParamList>>();

  const { data: wallet, isLoading } = useWallet();

  // Loading durumunda kısa placeholder; error'da da '-' gösterelim
  const formatBalance = (value?: string | null) => {
    if (!value) return '-';
    return formatNumberShort(value);
  };

  const usdText = isLoading ? '...' : formatBalance(wallet?.usdBalance);

  // LTPI (Long Term Probability Index) değerini formatla (+ veya - prefix ile)
  const ltpiDisplay = useMemo(() => {
    if (signal?.ltpiValue === undefined || signal?.ltpiValue === null) {
      return '-';
    }
    const value = signal.ltpiValue;
    const prefix = value >= 0 ? '+' : '';
    // Yüzdelik değer olarak göster (0-100 arası değer * 100 veya direkt)
    const displayValue =
      Math.abs(value) < 1 ? (value * 100).toFixed(0) : value.toFixed(0);
    return `${prefix}${displayValue}`;
  }, [signal?.ltpiValue]);

  // LTPI değerine göre renk
  const ltpiColor = useMemo(() => {
    if (signal?.ltpiValue === undefined || signal?.ltpiValue === null) {
      return theme.colors.text.muted2;
    }
    return signal.ltpiValue >= 0 ? theme.colors.success : theme.colors.error;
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
              fill={theme.colors.text.muted2}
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
          currency="USD"
          number={usdText}
        />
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
