import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { moderateScale, verticalScale } from '../../utils/metrics';
import { useTerminalStore } from '../TerminalScreenV2/store/terminalStore';
import {
  useMarketSnapshot,
  useTradePairs,
} from '../../hook/marketplace/marketplace.hook';
import PairHeader from './components/PairHeader';
import MarketStats from './components/MarketStats';
import OrderBook from './components/OrderBook';
import DepthSummary from './components/DepthSummary';
import PairSelectorModal from './components/PairSelectorModal';

const ProScreen: React.FC = () => {
  const { theme } = useTheme();
  const [isPairModalVisible, setIsPairModalVisible] = React.useState(false);

  const selectedPair = useTerminalStore(s => s.selectedPair);
  const setSelectedPair = useTerminalStore(s => s.setSelectedPair);

  const { data: snapshot, isLoading } = useMarketSnapshot(
    selectedPair?.id ?? null,
    {
      refetchInterval: 3000, // 3 second polling for live updates
    },
  );

  const { data: pairs } = useTradePairs();

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      {/* Pair Header with selector */}
      <PairHeader
        pair={selectedPair}
        onPress={() => setIsPairModalVisible(true)}
      />

      {selectedPair ? (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Market Stats Bar */}
          <MarketStats
            lastPrice={snapshot?.lastPrice ?? selectedPair.lastPrice}
            priceChange24h={
              snapshot?.priceChange24h ?? selectedPair.priceChange24h
            }
            volume24h={snapshot?.volume24h ?? selectedPair.volume24h}
            bestBid={snapshot?.bestBid}
            bestAsk={snapshot?.bestAsk}
            quoteAsset={selectedPair.quoteAsset}
            quoteItemName={selectedPair.quoteItemName}
          />

          {/* Order Book */}
          <OrderBook
            bids={snapshot?.bids ?? []}
            asks={snapshot?.asks ?? []}
            isLoading={isLoading}
          />

          {/* Depth Summary */}
          <DepthSummary
            bids={snapshot?.bids ?? []}
            asks={snapshot?.asks ?? []}
            availableForBuy={snapshot?.availableForBuy ?? 0}
            availableForSale={snapshot?.availableForSale ?? 0}
          />
        </ScrollView>
      ) : (
        <View style={styles.emptyState}>
          <Text
            style={[styles.emptyTitle, { color: theme.colors.onBackground }]}
          >
            Select a Trading Pair
          </Text>
          <Text
            style={[styles.emptySubtitle, { color: theme.colors.text.muted }]}
          >
            Tap above to choose a pair and view the order book
          </Text>
          <Pressable
            style={[
              styles.selectButton,
              { backgroundColor: theme.colors.primary },
            ]}
            onPress={() => setIsPairModalVisible(true)}
          >
            <Text
              style={[
                styles.selectButtonText,
                { color: theme.colors.onBackground },
              ]}
            >
              Select Pair
            </Text>
          </Pressable>
        </View>
      )}

      {/* Pair Selector Modal */}
      <PairSelectorModal
        visible={isPairModalVisible}
        onClose={() => setIsPairModalVisible(false)}
        pairs={pairs ?? []}
        selectedPairId={selectedPair?.id}
        onSelectPair={pair => {
          setSelectedPair(pair);
          setIsPairModalVisible(false);
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: moderateScale(16),
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: moderateScale(32),
  },
  emptyTitle: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(20),
    marginBottom: verticalScale(8),
  },
  emptySubtitle: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(14),
    textAlign: 'center',
    marginBottom: verticalScale(24),
  },
  selectButton: {
    paddingHorizontal: moderateScale(32),
    paddingVertical: verticalScale(12),
    borderRadius: moderateScale(8),
  },
  selectButtonText: {
    fontFamily: 'DMSans-SemiBold',
    fontSize: moderateScale(16),
  },
});

export default ProScreen;
