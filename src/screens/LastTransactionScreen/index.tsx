import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  ActivityIndicator,
} from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BackHeader from '../../components/BackHeader';
import { useTranslation } from 'react-i18next';
import { useAppNavigation } from '../../hooks/useAppNavigation';
import Filter from './components/Filter';
import { LastTransactionFilterType } from './types';
import { COLORS } from '../../theme/colors';
import Swap from './components/Swap';
import { useUserTrades } from '../../hook/marketplace/marketplace.hook';
import { IMarketTrade } from '../../services/marketplace/marketplace.types';
import dayjs from 'dayjs';
import 'dayjs/locale/tr'; // Import locale if needed

const LastTransactionScreen = () => {
  const { top } = useSafeAreaInsets();
  const { t } = useTranslation();
  const { goBack } = useAppNavigation();
  const [filter, setFilter] = React.useState<LastTransactionFilterType>('swap');

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    refetch,
    isRefetching,
  } = useUserTrades();

  // Group trades by date
  const sections = useMemo(() => {
    if (!data?.pages) return [];

    const allTrades = data.pages.flatMap(page => page.data);
    const grouped: { [key: string]: IMarketTrade[] } = {};

    allTrades.forEach(trade => {
      // Create date key (e.g., "16 February")
      const date = dayjs(trade.executedAt).locale('tr').format('D MMMM');
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(trade);
    });

    // Create sections array
    // Since backend returns trades sorted by Date DESC, the `allTrades` is already sorted.
    // Iterating through it will naturally create groups in order of appearance (Newest -> Oldest).
    // However, Object.keys() order is not guaranteed.
    // So we should map the keys respecting the original insertion order or sort explicitly.

    // Better approach: Reduce into array of sections to preserve order
    const sectionsArray: { title: string; data: IMarketTrade[] }[] = [];

    allTrades.forEach(trade => {
      const dateTitle = dayjs(trade.executedAt).locale('tr').format('D MMMM');
      const existingSection = sectionsArray.find(s => s.title === dateTitle);

      if (existingSection) {
        existingSection.data.push(trade);
      } else {
        sectionsArray.push({ title: dateTitle, data: [trade] });
      }
    });

    return sectionsArray;
  }, [data]);

  const renderItem = ({ item }: { item: IMarketTrade }) => {
    if (filter !== 'swap') return null;

    const isBuyer = item.role === 'buyer';

    // Data from backend is now fully populated
    const quoteName = item.quoteItemName ?? '';
    const quoteImage = item.quoteItemImageUrl ?? '';
    const baseName = item.baseItemName;
    const baseImage = item.baseItemImageUrl ?? '';

    // If Buyer: Spent Quote (From) -> Received Base (To)
    // If Seller: Spent Base (From) -> Received Quote (To)
    const fromName = isBuyer ? quoteName : baseName;
    const toName = isBuyer ? baseName : quoteName;

    const fromImage = isBuyer ? quoteImage : baseImage;
    const toImage = isBuyer ? baseImage : quoteImage;

    // Logic: Top (amountText) is always RECEIVED (+), Bottom (valueText) is always SPENT (-)

    let receivedText = '';
    let spentText = '';

    if (isBuyer) {
      // Buyer buys Base with Quote
      // Received: +Quantity Base
      // Spent: -TotalAmount Quote
      receivedText = `+${item.quantity} ${baseName}`;
      spentText = `-${Number(item.totalAmount).toLocaleString()} ${quoteName}`;
    } else {
      // Seller sells Base for Quote
      // Received: +TotalAmount Quote
      // Spent: -Quantity Base
      receivedText = `+${Number(
        item.totalAmount,
      ).toLocaleString()} ${quoteName}`;
      spentText = `-${item.quantity} ${baseName}`;
    }

    return (
      <View style={styles.itemContainer}>
        <Swap
          from={fromName}
          to={toName}
          fromImage={fromImage}
          toImage={toImage}
          amountText={receivedText}
          valueText={spentText}
          time={dayjs(item.executedAt).format('HH:mm')}
          tradePair={`${baseName}/${quoteName}`}
          lastPrice={`${Number(item.price).toLocaleString()} ${quoteName}`}
        />
      </View>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: top }]}>
      <BackHeader title={t('lastTransaction.title')} onPress={goBack} />
      <Filter filter={filter} setFilter={setFilter} />
      <View style={styles.divider} />

      {isLoading && !data ? (
        <View style={styles.center}>
          <ActivityIndicator color={COLORS.cyan} />
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          renderSectionHeader={({ section: { title } }) => (
            <Text style={styles.sectionHeader}>{title}</Text>
          )}
          contentContainerStyle={styles.listContent}
          onEndReached={() => {
            if (hasNextPage) fetchNextPage();
          }}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            isFetchingNextPage ? (
              <ActivityIndicator
                color={COLORS.cyan}
                style={styles.footerLoader}
              />
            ) : null
          }
          stickySectionHeadersEnabled={false}
        />
      )}
    </View>
  );
};

export default LastTransactionScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: horizontalScale(16),
    backgroundColor: COLORS.surface2Active,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.white5,
    marginHorizontal: -horizontalScale(16),
    marginBottom: verticalScale(16),
  },
  sectionHeader: {
    color: COLORS.white40,
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Medium',
    marginBottom: verticalScale(12),
    marginTop: verticalScale(8),
  },
  listContent: {
    paddingBottom: verticalScale(20),
  },
  itemContainer: {
    marginBottom: verticalScale(12),
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerLoader: {
    marginVertical: verticalScale(16),
  },
});
