import React, { useMemo } from 'react';
import { View } from 'react-native';
import { useCoinStore } from '../../../store/coinStore';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  verticalScale,
  moderateScale,
} from '../../../utils/metrics';
import { ekranStili, useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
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
  const r = useRenk();
  const styles = useStyles();
  const globalSelectedCoin = useCoinStore(state => state.selectedCoin);
  const selectedCoin = symbol || globalSelectedCoin;

  const isDark = theme.mode === 'dark';
  const gorunum = useMemo<GrafikGorunumu>(
    () => ({
      arkaPlan: isDark ? r('derinlik', K.h0D0D0D) : r('derinlik', K.white),
      yazi: isDark ? r('soluk', K.h9CA3AF) : r('soluk', K.h6B7280),
      izgara: isDark ? r('cizgi', K.h1F1F1F) : r('cizgi', K.hE5E7EB),
      cizgi: r('vurgu', K.cyan),
      alanUst: r('vurgu', K.cyan + '33', 0.2),
      alanAlt: r('vurgu', K.cyan + '00', 0),
      artis: r('kazanc', K.tradeBuy),
      dusus: r('zarar', K.tradeSell),
      artiIsaret: isDark ? r('soluk', K.h4B5563) : r('soluk', K.h9CA3AF),
      egri: false,
      yaziTipi: "'DM Sans', sans-serif",
      yaziBoyu: 12,
      sagBosluk: 5,
      gorunenCubuk: GORUNEN_CUBUK[interval] ?? null,
    }),
    [isDark, r, interval],
  );

  return (
    <View style={styles.container}>
      <FiyatGrafigi sembol={selectedCoin} aralik={interval} gorunum={gorunum} />
    </View>
  );
};

export default Chart;

const useStyles = ekranStili(r => ({
  container: {
    height: verticalScale(240),
    width: horizontalScale(360),
    backgroundColor: r('derinlik', K.surfaceDark2),
    borderRadius: moderateScale(8),
    overflow: 'hidden',
    position: 'relative',
  },
}));
