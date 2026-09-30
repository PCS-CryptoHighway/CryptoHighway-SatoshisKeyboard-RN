import React from 'react';
import { View, StyleSheet } from 'react-native';
import { verticalScale, moderateScale } from '../../../../../../utils/metrics';
import { COLORS } from '../../../../../../theme/colors';
import { useCryptoContentStore } from '../../stores/cryptoContent.store';
import { araligiCoz } from '../../../../../../providers/Price/araliklar';
import Intervals from './Intervals';
import FiyatGrafigi, { GrafikGorunumu } from './FiyatGrafigi';

/** Terminal grafiğinin 1.3 görünümü (renkler ve ölçüler aynı). */
const TERMINAL_GORUNUMU: GrafikGorunumu = {
  arkaPlan: 'transparent',
  yazi: '#FFFFFF99',
  izgara: null,
  cizgi: '#20FFEA',
  alanUst: 'rgba(0, 213, 190, 0.6)',
  alanAlt: 'rgba(3, 24, 34, 0.2)',
  artis: COLORS.tradeBuy,
  dusus: COLORS.tradeSell,
  artiIsaret: '#4B5563',
  egri: true,
  yaziTipi: "'Inter', sans-serif",
  yaziBoyu: 10,
  sagBosluk: 10,
  gorunenCubuk: null,
};

const Chart = () => {
  const selectedSymbol = useCryptoContentStore(state => state.selectedSymbol);
  const selectedInterval = useCryptoContentStore(state => state.selectedInterval);
  const chartType = useCryptoContentStore(state => state.chartType);

  return (
    <View style={styles.outerContainer}>
      <View style={styles.intervalsContainer}>
        <Intervals />
      </View>
      <View style={styles.container}>
        <FiyatGrafigi
          sembol={selectedSymbol}
          aralik={araligiCoz(selectedInterval)}
          tip={chartType === 'candle' ? 'mum' : 'cizgi'}
          gorunum={TERMINAL_GORUNUMU}
        />
      </View>
    </View>
  );
};

export default React.memo(Chart);

const styles = StyleSheet.create({
  outerContainer: {
    height: verticalScale(200),
    width: '100%',
    position: 'relative',
  },
  intervalsContainer: {
    zIndex: 30,
  },
  container: {
    flex: 1,
    overflow: 'hidden',
    position: 'relative',
    borderRadius: moderateScale(8),
  },
});
