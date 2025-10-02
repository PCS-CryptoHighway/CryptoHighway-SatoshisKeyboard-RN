import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import React, { useMemo } from 'react';
import LeftCard from './LeftCard';
import Signal from '../../assets/icons/signal.svg';
import Ellipse from '../../assets/icons/ellipse.svg';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import CurrencyCard from './CurrencyCard';
import { useWallet } from '../../hook/profile/profile.hook';
import { toNum } from '../../utils/numbers';
import { formatCompact } from '../../utils/numbers';

type SubHeaderProps = {
  style?: StyleProp<ViewStyle>;
};

const SubHeader: React.FC<SubHeaderProps> = ({ style }) => {
  const { theme } = useTheme();

  const { data: wallet, isLoading, isError } = useWallet();

  // Loading durumunda kısa placeholder; error’da da '-' gösterelim
  const usdText = isLoading ? '...' : formatCompact(toNum(wallet?.usdBalance));
  const pcsText = isLoading ? '...' : formatCompact(toNum(wallet?.pcsBalance));
  // opsiyoneller: yoksa '-' (isteğin doğrultusunda)
  const usdtText = isLoading
    ? '...'
    : wallet?.usdtBalance != null
    ? formatCompact(toNum(wallet.usdtBalance))
    : '-';
  const pixText = isLoading
    ? '...'
    : wallet?.pixBalance != null
    ? formatCompact(toNum(wallet.pixBalance))
    : '-';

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
              fill={theme.colors.text.muted2}
              width={horizontalScale(13)}
              height={horizontalScale(13)}
            />
          }
          number="+097"
        />
        <LeftCard
          icon={
            <Ellipse
              fill={theme.colors.text.muted2}
              width={horizontalScale(8)}
              height={horizontalScale(8)}
            />
          }
          number="587"
        />
      </View>
      <View style={{ flexDirection: 'row' }}>
        <CurrencyCard
          style={{
            ...styles.border,
            borderRightColor: theme.colors.text.muted2,
          }}
          currency="USD"
          number={usdText}
        />
        <CurrencyCard
          style={{
            ...styles.border,
            borderRightColor: theme.colors.text.muted2,
          }}
          currency="PCS"
          number={pcsText}
        />
        <CurrencyCard
          style={{
            ...styles.border,
            borderRightColor: theme.colors.text.muted2,
          }}
          currency="USDT"
          number={usdtText}
        />
        <CurrencyCard currency="P1X" number={pixText} />
      </View>
    </View>
  );
};

export default React.memo(SubHeader);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    width: '100%',
    paddingLeft: horizontalScale(16),
    justifyContent: 'space-between',
    height: verticalScale(30),
  },
  border: {
    borderRightWidth: 1,
  },
});
