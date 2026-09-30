import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { useCoinStore } from '../../../store/coinStore';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  verticalScale,
  moderateScale,
} from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';
import { PazarAraligi } from '../../../providers/Price/araliklar';
import FiyatGrafigi, {
  GrafikGorunumu,
} from '../../TerminalScreen/Contents/CryptoContent/components/Chart/FiyatGrafigi';

type ChartProps = {
  interval: PazarAraligi;
  symbol?: string;
};

/** Açılışta görünen çubuk (1.3'ün sayıları); uzun aralıkta hepsi sığar. */
const GORUNEN_CUBUK: Partial<Record<PazarAraligi, number>> = {
  '1s': 120,
  '1m': 60,
  '1h': 50,
};

/**
 * Market grafiği — Terminal ile AYNI bileşen (FiyatGrafigi, tek yerel sayfa);
 * yalnız görünüm bu ekranın 1.3 renkleri (A-2).
 */
const Chart: React.FC<ChartProps> = ({ interval, symbol }) => {
  const { theme } = useTheme();
  const globalSelectedCoin = useCoinStore(state => state.selectedCoin);
  const selectedCoin = symbol || globalSelectedCoin;

  const isDark = theme.mode === 'dark';
  const cizgi = theme.colors.primary;
  const gorunum = useMemo<GrafikGorunumu>(
    () => ({
      arkaPlan: isDark ? '#0D0D0D' : '#FFFFFF',
      yazi: isDark ? '#9CA3AF' : '#6B7280',
      izgara: isDark ? '#1F1F1F' : '#E5E7EB',
      cizgi,
      alanUst: `${cizgi}33`,
      alanAlt: `${cizgi}00`,
      artis: COLORS.tradeBuy,
      dusus: COLORS.tradeSell,
      artiIsaret: isDark ? '#4B5563' : '#9CA3AF',
      egri: false,
      yaziTipi: "'DM Sans', sans-serif",
      yaziBoyu: 12,
      sagBosluk: 5,
      gorunenCubuk: GORUNEN_CUBUK[interval] ?? null,
    }),
    [isDark, cizgi, interval],
  );

  return (
    <View style={styles.container}>
      <FiyatGrafigi sembol={selectedCoin} aralik={interval} gorunum={gorunum} />
    </View>
  );
};

export default Chart;

const styles = StyleSheet.create({
  container: {
    height: verticalScale(240),
    width: horizontalScale(360),
    backgroundColor: COLORS.surfaceDark2,
    borderRadius: moderateScale(8),
    overflow: 'hidden',
    position: 'relative',
  },
});
