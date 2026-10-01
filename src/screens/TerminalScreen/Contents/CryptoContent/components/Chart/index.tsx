import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { verticalScale, moderateScale } from '../../../../../../utils/metrics';
import { useRenk, type RenkFn } from '../../../../../../sk/ekran/tema';
import { K } from '../../../../../../sk/ekran/klasik';
import { useCryptoContentStore } from '../../stores/cryptoContent.store';
import { araligiCoz } from '../../../../../../providers/Price/araliklar';
import Intervals from './Intervals';
import FiyatGrafigi, { GrafikGorunumu } from './FiyatGrafigi';

/** Terminal grafiğinin 1.3 görünümü (renkler ve ölçüler aynı). */
const terminalGorunumu = (r: RenkFn): GrafikGorunumu => ({
  arkaPlan: 'transparent',
  yazi: r('soluk', K.white60),
  izgara: null,
  cizgi: r('vurgu', K.cyan),
  alanUst: r('vurgu', K.a00D5BE_60, 0.6),
  alanAlt: r('zemin', K.a031822_20, 0.2),
  artis: r('kazanc', K.tradeBuy),
  dusus: r('zarar', K.tradeSell),
  artiIsaret: r('soluk', K.h4B5563),
  egri: true,
  yaziTipi: "'Inter', sans-serif",
  yaziBoyu: 10,
  sagBosluk: 10,
  gorunenCubuk: null,
});

const Chart = () => {
  const r = useRenk();
  const gorunum = useMemo(() => terminalGorunumu(r), [r]);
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
          gorunum={gorunum}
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
