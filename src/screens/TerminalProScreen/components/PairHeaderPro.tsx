/**
 * PairHeaderPro Component
 * Modern pair selector header
 */

import React, { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { View, Pressable, Image } from 'react-native';
import { Text } from '../../../sk/harf/Metin';
import Animated from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { useStyles } from '../styles';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { ITradePair } from '../../../services/marketplace/marketplace.types';
import { sanalKurEtiketi } from '../../../sk/para/kurAdi';

interface PairHeaderProProps {
  pair: ITradePair | null;
  onPress: () => void;
}

const ChevronDown = () => {
  const r = useRenk();
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6 9L12 15L18 9"
        stroke={r('metinYumusak', K.hA1A1AA)}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

const PairHeaderPro: React.FC<PairHeaderProProps> = memo(
  ({ pair, onPress }) => {
    const { t } = useTranslation();
    const r = useRenk();
    const styles = useStyles();
    return (
      <Animated.View>
        <Pressable style={styles.pairHeader} onPress={onPress}>
          <View style={styles.pairInfo}>
            {/* Pair Icon */}
            {pair?.baseItemImageUrl ? (
              <Image
                source={{ uri: pair.baseItemImageUrl }}
                style={styles.pairIcon}
                resizeMode="contain"
              />
            ) : (
              <View style={styles.pairIconPlaceholder}>
                <Text style={{ color: r('soluk', K.h71717A), fontSize: 18 }}>
                  ?
                </Text>
              </View>
            )}

            {/* Pair Name */}
            <View style={styles.pairTextContainer}>
              <Text style={styles.pairName}>
                {pair ? pair.baseItemName : t('terminalPro.selectPair')}
              </Text>
              <Text style={styles.pairQuote}>
                {pair
                  ? pair.quoteAsset === 'USD'
                    ? `/ ${sanalKurEtiketi()}`
                    : `/ ${pair.quoteItemName}`
                  : t('terminalPro.tapToChoosePair')}
              </Text>
            </View>
          </View>

          {/* Selector Button */}
          <View style={styles.pairSelector}>
            <Text style={styles.pairSelectorText}>{t('terminalPro.change')}</Text>
            <ChevronDown />
          </View>
        </Pressable>
      </Animated.View>
    );
  },
);

export default PairHeaderPro;
