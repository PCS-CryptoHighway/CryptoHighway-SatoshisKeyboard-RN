import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  FlatList,
  SafeAreaView,
  Image,
} from 'react-native';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { moderateScale, verticalScale } from '../../../utils/metrics';
import { ITradePair } from '../../../services/marketplace/marketplace.types';
import { Icon } from '../../../components/Icon';

interface PairSelectorModalProps {
  visible: boolean;
  onClose: () => void;
  pairs: ITradePair[];
  selectedPairId: string | undefined;
  onSelectPair: (pair: ITradePair) => void;
}

const PairSelectorModal: React.FC<PairSelectorModalProps> = ({
  visible,
  onClose,
  pairs,
  selectedPairId,
  onSelectPair,
}) => {
  const { theme } = useTheme();

  const renderItem = ({ item }: { item: ITradePair }) => {
    const isSelected = item.id === selectedPairId;
    const priceChange = parseFloat(item.priceChange24h || '0');
    const isPositive = priceChange >= 0;

    return (
      <Pressable
        style={[
          styles.pairItem,
          {
            backgroundColor: isSelected
              ? theme.colors.surfaceVariant2
              : 'transparent',
          },
        ]}
        onPress={() => onSelectPair(item)}
      >
        <View style={styles.pairLeft}>
          {item.baseItemImageUrl ? (
            <Image
              source={{ uri: item.baseItemImageUrl }}
              style={styles.pairIcon}
              resizeMode="contain"
            />
          ) : (
            <View
              style={[
                styles.pairIconPlaceholder,
                { backgroundColor: theme.colors.surface },
              ]}
            >
              <Text
                style={[styles.iconText, { color: theme.colors.text.muted }]}
              >
                ?
              </Text>
            </View>
          )}

          <View style={styles.pairInfo}>
            <Text
              style={[styles.pairName, { color: theme.colors.onBackground }]}
            >
              {item.baseItemName}
            </Text>
            <Text
              style={[styles.pairQuote, { color: theme.colors.text.muted }]}
            >
              {item.quoteAsset === 'USD' ? 'USD' : item.quoteItemName}
            </Text>
          </View>
        </View>

        <View style={styles.pairRight}>
          <Text
            style={[styles.pairPrice, { color: theme.colors.onBackground }]}
          >
            {item.lastPrice
              ? `$${parseFloat(item.lastPrice).toLocaleString()}`
              : '-'}
          </Text>
          <Text
            style={[
              styles.pairChange,
              {
                color: isPositive
                  ? theme.colors.trade.buy
                  : theme.colors.trade.sell,
              },
            ]}
          >
            {isPositive ? '+' : ''}
            {priceChange.toFixed(2)}%
          </Text>
        </View>

        {isSelected && (
          <Icon name="check" size={20} color={theme.colors.primaryActive} />
        )}
      </Pressable>
    );
  };

  const ItemSeparator = React.useCallback(
    () => (
      <View
        style={[styles.separator, { backgroundColor: theme.colors.surface }]}
      />
    ),
    [theme.colors.surface],
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView
        style={[styles.container, { backgroundColor: theme.colors.background }]}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text
            style={[styles.headerTitle, { color: theme.colors.onBackground }]}
          >
            Select Pair
          </Text>
          <Pressable style={styles.closeButton} onPress={onClose}>
            <Icon name="close" size={24} color={theme.colors.text.muted} />
          </Pressable>
        </View>

        {/* Pairs List */}
        <FlatList
          data={pairs}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={ItemSeparator}
        />
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(20),
    paddingVertical: verticalScale(16),
    borderBottomWidth: 1,
    borderBottomColor: '#2C2C2C20',
  },
  headerTitle: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(20),
  },
  closeButton: {
    padding: moderateScale(8),
  },
  listContent: {
    paddingHorizontal: moderateScale(16),
    paddingTop: verticalScale(8),
  },
  pairItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(14),
    paddingHorizontal: moderateScale(12),
    borderRadius: moderateScale(10),
  },
  pairLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  pairIcon: {
    width: moderateScale(36),
    height: moderateScale(36),
    borderRadius: moderateScale(18),
  },
  pairIconPlaceholder: {
    width: moderateScale(36),
    height: moderateScale(36),
    borderRadius: moderateScale(18),
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: moderateScale(14),
    fontFamily: 'DMSans-Bold',
  },
  pairInfo: {
    marginLeft: moderateScale(12),
  },
  pairName: {
    fontFamily: 'DMSans-SemiBold',
    fontSize: moderateScale(15),
  },
  pairQuote: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(12),
    marginTop: verticalScale(2),
  },
  pairRight: {
    alignItems: 'flex-end',
    marginRight: moderateScale(12),
  },
  pairPrice: {
    fontFamily: 'DMSans-SemiBold',
    fontSize: moderateScale(14),
  },
  pairChange: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(12),
    marginTop: verticalScale(2),
  },
  separator: {
    height: 1,
    marginHorizontal: moderateScale(8),
  },
});

export default PairSelectorModal;
