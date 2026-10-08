import { View, Pressable, Text } from 'react-native';
import {
  verticalScale,
  horizontalScale,
  moderateScale,
} from '../../../../../../utils/metrics';
import { useTerminalStore } from '../../../../store/terminalStore';
import { SheetAPI } from '../../../../../../store/sheetStore';
// import LimitPriceSheet from '../Sheet/LimitPriceSheet'; // Deprecated
import { useAppNavigation } from '../../../../../../hooks/useAppNavigation';

import { useMarketSnapshot } from '../../../../../../hook/marketplace/marketplace.hook';
import { ekranStili, useRenk } from '../../../../../../sk/ekran/tema';
import { K } from '../../../../../../sk/ekran/klasik';
import { kotaTutari } from '../../../../../../sk/para/yumusakPara';
import { seciliParaDili } from '../../../../../../sk/para/sanalDolar';
import { Icon } from '../../../../../../components/Icon';
import { useTranslation } from 'react-i18next';
import PriceInfoSheet from '../Sheet/PriceInfoSheet';

/**
 * ItemDescription - Seçili moda göre (Market/Limit) bilgi gösterir
 * Market: "1 GOLD ~ $1,900"
 * Limit: "BUY WHEN $1,800" (Tıklanabilir)
 */
const ItemDescription = () => {
  const { t } = useTranslation();
  const r = useRenk();
  const styles = useStyles();
  const selectedPair = useTerminalStore(s => s.selectedPair);
  const activeFilter = useTerminalStore(s => s.activeFilter);
  const orderMode = useTerminalStore(s => s.orderMode);
  const setOrderMode = useTerminalStore(s => s.setOrderMode);
  const limitPrice = useTerminalStore(s => s.limitPrice);

  // Real-time data fetching
  const { data: snapshot } = useMarketSnapshot(selectedPair?.id ?? null);
  const { navigateTo } = useAppNavigation();

  // Pair seçili değilse boş göster
  if (!selectedPair) {
    return <View style={styles.container} />;
  }

  const itemName = selectedPair.baseItemName;
  const isLimitMode = orderMode === 'limit' || activeFilter === 'time';

  const handleModeChange = (mode: 'market' | 'limit') => {
    setOrderMode(mode);
  };

  const modeSwitch = (
    <View style={styles.modeSwitchContainer}>
      <Pressable
        style={[
          styles.modeSwitchButton,
          !isLimitMode && styles.modeSwitchButtonActive,
        ]}
        onPress={() => handleModeChange('market')}
      >
        <Text
          style={[
            styles.modeSwitchText,
            !isLimitMode && styles.modeSwitchTextActive,
          ]}
        >
          {t('terminal.mode.market')}
        </Text>
      </Pressable>
      <Pressable
        style={[
          styles.modeSwitchButton,
          isLimitMode && styles.modeSwitchButtonActive,
        ]}
        onPress={() => handleModeChange('limit')}
      >
        <Text
          style={[
            styles.modeSwitchText,
            isLimitMode && styles.modeSwitchTextActive,
          ]}
        >
          {t('terminal.mode.limit')}
        </Text>
      </Pressable>
    </View>
  );

  const handlePressLimit = () => {
    if (!isLimitMode) return;
    navigateTo('LimitOrderScreen');
  };

  // Limit Mode Text
  if (isLimitMode) {
    // Limit fiyatı kota birimindedir (store P1X): yumuşak parada sanal $, eşyada G.
    const formattedLimit = kotaTutari(
      limitPrice,
      selectedPair.quoteAsset,
      seciliParaDili(),
      n => `${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}G`,
    );

    return (
      <Pressable onPress={handlePressLimit} style={styles.container}>
        <View style={styles.leftColumn}>
          {modeSwitch}
          <View style={styles.limitContainer}>
            <Text style={styles.limitText}>{t('terminal.limitTrigger')}</Text>
            <Text style={styles.limitValue}>
              1 {itemName} <Text style={{ color: r('metin', K.white) }}>=</Text>{' '}
              {formattedLimit}
            </Text>
          </View>
        </View>
        <Icon name={'right'} height={12} width={12} color={r('solukIkincil', K.white40)} />
      </Pressable>
    );
  }

  // Market Mode Text (Default)
  // Snapshot varsa onu kullan (Canlı), yoksa statik veriyi kullan
  const lastPriceStr = snapshot?.lastPrice ?? selectedPair.lastPrice;
  const lastPrice = lastPriceStr ? parseFloat(lastPriceStr) : 0;

  // Yumuşak para çifti: son fiyat P1X defteri → sanal $ (÷100, seçili dil).
  const formattedPrice = kotaTutari(lastPrice, selectedPair.quoteAsset, seciliParaDili(), n =>
    `${n.toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })}G`,
  );

  // USD ise label boş, G ise zaten suffix ekledik o yüzden label'a gerek yok
  // const quoteLabel = '';

  const handlePriceInfo = () => {
    if (isLimitMode) return;
    // Sheet aç
    SheetAPI.open(
      'custom',
      {
        render: id => <PriceInfoSheet id={id} />,
      },
      {
        snapPoints: ['30%'],
        allowBackdropClose: true,
      },
    );
  };

  return (
    <Pressable style={styles.container} onPress={handlePriceInfo}>
      <View style={styles.leftColumn}>
        {modeSwitch}
        <View style={styles.rowContainer}>
          <Text style={styles.text}>
            1 {itemName} = {formattedPrice}
          </Text>
        </View>
      </View>
      <View style={styles.rowContainer}>
        <View style={styles.fireContainer}>
          <Icon name={'fire'} height={12} width={12} />
          <Text style={styles.fireText}>{t('terminal.gasless')}</Text>
        </View>
        <Icon name={'right'} height={12} width={12} color={r('solukIkincil', K.white40)} />
      </View>
    </Pressable>
  );
};

export default ItemDescription;

const useStyles = ekranStili(r => ({
  container: {
    minHeight: verticalScale(52),
    paddingVertical: verticalScale(6),
    alignItems: 'center',
    justifyContent: 'space-between', // Center content
    flexDirection: 'row',
    paddingHorizontal: horizontalScale(16),
  },
  rowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
  },
  leftColumn: {
    flex: 1,
    gap: verticalScale(4),
  },
  modeSwitchContainer: {
    alignSelf: 'flex-start',
    borderRadius: moderateScale(8),
    padding: moderateScale(2),
    backgroundColor: r('girdi', K.black20),
    flexDirection: 'row',
    gap: horizontalScale(4),
  },
  modeSwitchButton: {
    borderRadius: moderateScale(6),
    paddingVertical: verticalScale(2),
    paddingHorizontal: horizontalScale(8),
  },
  modeSwitchButtonActive: {
    backgroundColor: r('vurgu', K.cyan10, 0.1),
  },
  modeSwitchText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(10),
    color: r('soluk', K.white60),
  },
  modeSwitchTextActive: {
    fontFamily: 'Inter-SemiBold',
    color: r('vurgu', K.cyan),
  },
  limitContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  underline: {
    height: 1,
    width: '100%',
    marginTop: 2,
    opacity: 0.5,
  },
  limitText: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Regular',
    color: r('metin', K.white),
    marginRight: horizontalScale(4),
  },
  limitValue: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Medium',
    color: r('vurgu', K.cyan),
  },
  text: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Regular',
    color: r('soluk', K.white60),
  },
  fireText: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-SemiBold',
    color: r('kor', K.fire),
  },
  fireContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(3),
    paddingVertical: verticalScale(5),
    paddingHorizontal: horizontalScale(8),
    borderRadius: moderateScale(8),
    backgroundColor: r('kor', K.fire20, 0.2),
  },
}));
