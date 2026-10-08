/**
 * PairSelectorModalPro Component
 * Professional pair selector with search functionality
 */

import React, { memo, useState, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  View,
  Modal,
  Pressable,
  FlatList,
  SafeAreaView,
  Image,
  TextInput,
} from 'react-native';
import { Text } from '../../../sk/harf/Metin';
import Animated, { FadeIn } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { useStyles } from '../styles';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { ITradePair } from '../../../services/marketplace/marketplace.types';
import { kurEtiketi } from '../../../sk/para/kurAdi';
import { yumusakParaMi } from '../../../sk/para/yumusakPara';
import { p1xKisa, p1xMetni } from '../../../sk/para/sanalDolar';
import { seciliParaDili, yuzdeSabit } from '../../../sk/sayi/sayi';

interface PairSelectorModalProProps {
  visible: boolean;
  onClose: () => void;
  pairs: ITradePair[];
  selectedPairId: string | undefined;
  onSelectPair: (pair: ITradePair) => void;
}

// Icons
const SearchIcon = () => {
  const r = useRenk();
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M21 21L15 15M17 10C17 13.866 13.866 17 10 17C6.13401 17 3 13.866 3 10C3 6.13401 6.13401 3 10 3C13.866 3 17 6.13401 17 10Z"
        stroke={r('soluk', K.h71717A)}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

const CloseIcon = () => {
  const r = useRenk();
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path
        d="M18 6L6 18M6 6L18 18"
        stroke={r('metinYumusak', K.hA1A1AA)}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

const CheckIcon = () => {
  const r = useRenk();
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M20 6L9 17L4 12"
        stroke={r('vurgu', K.h8B5CF6)}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

// Pair Item Component
interface PairItemProps {
  pair: ITradePair;
  isSelected: boolean;
  onPress: () => void;
  index: number;
}

const PairItem = memo(({ pair, isSelected, onPress, index: _index }: PairItemProps) => {
  const { t } = useTranslation();
  const r = useRenk();
  const styles = useStyles();
  const priceChange = parseFloat(pair.priceChange24h || '0');
  const isPositive = priceChange >= 0;

  // Hacim kota cinsinden toplamdır: `$` yalnız yumuşak parada (P1X → sanal $).
  const formatVolume = (vol: string) => {
    if (yumusakParaMi(pair.quoteAsset)) return p1xKisa(vol || '0', seciliParaDili());
    const v = parseFloat(vol || '0');
    if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
    if (v >= 1_000) return `${(v / 1_000).toFixed(1)}K`;
    return v.toFixed(0);
  };

  return (
    <Animated.View>
      <Pressable
        style={[
          styles.modalPairItem,
          isSelected && styles.modalPairItemSelected,
        ]}
        onPress={onPress}
      >
        {/* Icon */}
        {pair.baseItemImageUrl ? (
          <Image
            source={{ uri: pair.baseItemImageUrl }}
            style={styles.modalPairIcon}
            resizeMode="contain"
          />
        ) : (
          <View style={styles.modalPairIcon}>
            <Text style={{ color: r('soluk', K.h71717A) }}>?</Text>
          </View>
        )}

        {/* Info */}
        <View style={styles.modalPairInfo}>
          <Text style={styles.modalPairName}>
            {pair.baseItemName}
            <Text style={{ color: r('soluk', K.h71717A) }}>
              {' '}
              / {kurEtiketi(pair.quoteAsset, pair.quoteItemName)}
            </Text>
          </Text>
          <Text style={styles.modalPairVolume}>
            {t('terminalPro.volumeLabel', { value: formatVolume(pair.volume24h) })}
          </Text>
        </View>

        {/* Price & Change */}
        <View style={styles.modalPairPriceContainer}>
          <Text style={styles.modalPairPrice}>
            {pair.lastPrice
              ? yumusakParaMi(pair.quoteAsset)
                ? p1xMetni(pair.lastPrice, seciliParaDili())
                : `${parseFloat(pair.lastPrice).toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                  })}G`
              : '—'}
          </Text>
          <Text
            style={[
              styles.modalPairChange,
              isPositive
                ? styles.modalPairChangeUp
                : styles.modalPairChangeDown,
            ]}
          >
            {isPositive ? '+' : ''}
            {yuzdeSabit(priceChange, seciliParaDili())}
          </Text>
        </View>

        {/* Selected Indicator */}
        {isSelected && (
          <View style={{ marginLeft: 8 }}>
            <CheckIcon />
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
});

const PairSelectorModalPro: React.FC<PairSelectorModalProProps> = memo(
  ({ visible, onClose, pairs, selectedPairId, onSelectPair }) => {
    const { t } = useTranslation();
    const r = useRenk();
    const styles = useStyles();
    const [searchQuery, setSearchQuery] = useState('');

    // Filter pairs by search query
    const filteredPairs = useMemo(() => {
      if (!searchQuery.trim()) return pairs;

      const query = searchQuery.toLowerCase();
      return pairs.filter(
        pair =>
          pair.baseItemName.toLowerCase().includes(query) ||
          (pair.quoteItemName?.toLowerCase().includes(query) ?? false),
      );
    }, [pairs, searchQuery]);

    const handleSelect = useCallback(
      (pair: ITradePair) => {
        onSelectPair(pair);
        setSearchQuery('');
      },
      [onSelectPair],
    );

    const handleClose = useCallback(() => {
      setSearchQuery('');
      onClose();
    }, [onClose]);

    const renderItem = useCallback(
      ({ item, index }: { item: ITradePair; index: number }) => (
        <PairItem
          pair={item}
          isSelected={item.id === selectedPairId}
          onPress={() => handleSelect(item)}
          index={index}
        />
      ),
      [selectedPairId, handleSelect],
    );

    const keyExtractor = useCallback((item: ITradePair) => item.id, []);

    return (
      <Modal
        visible={visible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={handleClose}
      >
        <SafeAreaView style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{t('terminalPro.selectTradingPair')}</Text>
            <Pressable style={styles.modalCloseButton} onPress={handleClose}>
              <CloseIcon />
            </Pressable>
          </View>

          {/* Search */}
          <Animated.View
            entering={FadeIn.duration(300)}
            style={styles.modalSearchContainer}
          >
            <SearchIcon />
            <TextInput
              style={styles.modalSearchInput}
              placeholder={t('terminalPro.searchPairs')}
              placeholderTextColor={r('solukIkincil', K.h71717A)}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </Animated.View>

          {/* Pairs List */}
          <FlatList
            data={filteredPairs}
            keyExtractor={keyExtractor}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
            initialNumToRender={15}
            maxToRenderPerBatch={10}
            windowSize={10}
            ListEmptyComponent={
              <View style={styles.loadingContainer}>
                <Text style={styles.loadingText}>
                  {searchQuery
                    ? t('terminalPro.noPairsFound')
                    : t('terminalPro.noTradingPairs')}
                </Text>
              </View>
            }
          />
        </SafeAreaView>
      </Modal>
    );
  },
);

export default PairSelectorModalPro;
