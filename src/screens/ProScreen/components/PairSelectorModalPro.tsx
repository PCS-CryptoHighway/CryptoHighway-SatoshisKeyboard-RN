/**
 * PairSelectorModalPro Component
 * Professional pair selector with search functionality
 */

import React, { memo, useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  Modal,
  Pressable,
  FlatList,
  SafeAreaView,
  Image,
  TextInput,
} from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { styles, PRO_COLORS } from '../styles';
import { ITradePair } from '../../../services/marketplace/marketplace.types';

interface PairSelectorModalProProps {
  visible: boolean;
  onClose: () => void;
  pairs: ITradePair[];
  selectedPairId: string | undefined;
  onSelectPair: (pair: ITradePair) => void;
}

// Icons
const SearchIcon = () => (
  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
    <Path
      d="M21 21L15 15M17 10C17 13.866 13.866 17 10 17C6.13401 17 3 13.866 3 10C3 6.13401 6.13401 3 10 3C13.866 3 17 6.13401 17 10Z"
      stroke={PRO_COLORS.textMuted}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const CloseIcon = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M18 6L6 18M6 6L18 18"
      stroke={PRO_COLORS.textSecondary}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const CheckIcon = () => (
  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
    <Path
      d="M20 6L9 17L4 12"
      stroke={PRO_COLORS.accentPurple}
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

// Pair Item Component
interface PairItemProps {
  pair: ITradePair;
  isSelected: boolean;
  onPress: () => void;
  index: number;
}

const PairItem = memo(({ pair, isSelected, onPress, index }: PairItemProps) => {
  const priceChange = parseFloat(pair.priceChange24h || '0');
  const isPositive = priceChange >= 0;

  const formatVolume = (vol: string) => {
    const v = parseFloat(vol || '0');
    if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(1)}M`;
    if (v >= 1_000) return `$${(v / 1_000).toFixed(1)}K`;
    return `$${v.toFixed(0)}`;
  };

  return (
    <Animated.View entering={FadeInDown.delay(index * 30).duration(200)}>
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
            <Text style={{ color: PRO_COLORS.textMuted }}>?</Text>
          </View>
        )}

        {/* Info */}
        <View style={styles.modalPairInfo}>
          <Text style={styles.modalPairName}>
            {pair.baseItemName}
            <Text style={{ color: PRO_COLORS.textMuted }}>
              {' '}
              / {pair.quoteAsset === 'USD' ? 'USD' : pair.quoteItemName}
            </Text>
          </Text>
          <Text style={styles.modalPairVolume}>
            Vol: {formatVolume(pair.volume24h)}
          </Text>
        </View>

        {/* Price & Change */}
        <View style={styles.modalPairPriceContainer}>
          <Text style={styles.modalPairPrice}>
            {pair.lastPrice
              ? pair.quoteAsset === 'USD'
                ? `$${parseFloat(pair.lastPrice).toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                  })}`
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
            {priceChange.toFixed(2)}%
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
            <Text style={styles.modalTitle}>Select Trading Pair</Text>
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
              placeholder="Search pairs..."
              placeholderTextColor={PRO_COLORS.textMuted}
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
                    ? 'No pairs found'
                    : 'No trading pairs available'}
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
