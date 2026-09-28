import React from 'react';
import { Image, ImageSourcePropType, View, StyleSheet } from 'react-native';
import { moderateScale } from '../utils/metrics';
import { COLORS } from '../theme/colors';
import { tabanSembol } from '../providers/Price/sembol';

type CoinIconProps = {
  symbol: string;
  size?: number;
};

/**
 * Coin ikonları uygulamanın İÇİNDE (A-2): 1.3 her ikonu jsdelivr CDN'inden
 * çekiyordu. Görseller aynı set (spothq/cryptocurrency-icons, CC0, 32 px) —
 * iOS'un aynı CDN'den önbelleğe aldığı dosyalar. Kapsam = sunucunun ilan
 * ettiği coinler (Server `coin-kapsami.ts`: BTC · ETH · SOL); kapsam dışı
 * sembolde nötr daire (1.3'ün yüklenemedi hâli), ağ isteği yok.
 */
const IKONLAR: Record<string, ImageSourcePropType> = {
  BTC: require('../assets/coins/btc.png'),
  ETH: require('../assets/coins/eth.png'),
  SOL: require('../assets/coins/sol.png'),
};

const CoinIcon = ({ symbol, size = 20 }: CoinIconProps) => {
  const kaynak = IKONLAR[tabanSembol(symbol) ?? ''];
  const scaled = moderateScale(size);
  const kutu = { width: scaled, height: scaled, borderRadius: scaled / 2 };

  if (!kaynak) {
    return <View style={[styles.fallback, kutu]} />;
  }

  return <Image source={kaynak} style={kutu} resizeMode="contain" />;
};

export default React.memo(CoinIcon);

const styles = StyleSheet.create({
  fallback: {
    backgroundColor: COLORS.textMutedDark5,
  },
});
