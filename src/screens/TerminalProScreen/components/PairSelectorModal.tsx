import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  View,
  Text,
  Modal,
  Pressable,
  FlatList,
  SafeAreaView,
  Image,
} from 'react-native';
import { ekranStili, useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { moderateScale, verticalScale } from '../../../utils/metrics';
import { ITradePair } from '../../../services/marketplace/marketplace.types';
import { Icon } from '../../../components/Icon';
import { kurEtiketi } from '../../../sk/para/kurAdi';
import { yumusakParaMi } from '../../../sk/para/yumusakPara';
import { p1xMetni } from '../../../sk/para/sanalDolar';
import { seciliParaDili, yuzdeSabit } from '../../../sk/sayi/sayi';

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
  const { t } = useTranslation();
  const r = useRenk();
  const styles = useStyles();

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
              ? r('kart', K.surfaceDark2)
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
                { backgroundColor: r('girdi', K.surfaceDark) },
              ]}
            >
              <Text
                style={[styles.iconText, { color: r('metinYumusak', K.textMutedDark) }]}
              >
                ?
              </Text>
            </View>
          )}

          <View style={styles.pairInfo}>
            <Text
              style={[styles.pairName, { color: r('metin', K.white2) }]}
            >
              {item.baseItemName}
            </Text>
            <Text
              style={[styles.pairQuote, { color: r('metinYumusak', K.textMutedDark) }]}
            >
              {kurEtiketi(item.quoteAsset, item.quoteItemName)}
            </Text>
          </View>
        </View>

        <View style={styles.pairRight}>
          <Text
            style={[styles.pairPrice, { color: r('metin', K.white2) }]}
          >
            {item.lastPrice
              ? yumusakParaMi(item.quoteAsset)
                ? p1xMetni(item.lastPrice, seciliParaDili())
                : `${parseFloat(item.lastPrice).toLocaleString()} ${kurEtiketi(item.quoteAsset, item.quoteItemName)}`
              : '-'}
          </Text>
          <Text
            style={[
              styles.pairChange,
              {
                color: isPositive
                  ? r('kazanc', K.tradeBuy)
                  : r('zarar', K.tradeSell),
              },
            ]}
          >
            {isPositive ? '+' : ''}
            {yuzdeSabit(priceChange, seciliParaDili())}
          </Text>
        </View>

        {isSelected && (
          <Icon name="check" size={20} color={r('vurgu', K.primaryActive)} />
        )}
      </Pressable>
    );
  };

  const ItemSeparator = React.useCallback(
    () => (
      <View
        style={[styles.separator, { backgroundColor: r('cizgi', K.surfaceDark) }]}
      />
    ),
    [r, styles.separator],
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView
        style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text
            style={[styles.headerTitle, { color: r('metin', K.white2) }]}
          >
            {t('terminalPro.selectPair')}
          </Text>
          <Pressable style={styles.closeButton} onPress={onClose}>
            <Icon name="close" size={24} color={r('metinYumusak', K.textMutedDark)} />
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

const useStyles = ekranStili(r => ({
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
    borderBottomColor: r('cizgi', K.h2C2C2C20),
  },
  headerTitle: {
    fontFamily: 'Inter-Bold',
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
    fontFamily: 'Inter-Bold',
  },
  pairInfo: {
    marginLeft: moderateScale(12),
  },
  pairName: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(15),
  },
  pairQuote: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    marginTop: verticalScale(2),
  },
  pairRight: {
    alignItems: 'flex-end',
    marginRight: moderateScale(12),
  },
  pairPrice: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(14),
  },
  pairChange: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
    marginTop: verticalScale(2),
  },
  separator: {
    height: 1,
    marginHorizontal: moderateScale(8),
  },
}));

export default PairSelectorModal;
