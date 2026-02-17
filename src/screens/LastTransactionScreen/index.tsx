import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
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
import 'dayjs/locale/tr';
import 'dayjs/locale/en'; // Ensure English locale is available

const LastTransactionScreen = () => {
  const { top } = useSafeAreaInsets();
  const { t, i18n } = useTranslation();
  const { goBack, navigateTo } = useAppNavigation();
  const [filter, setFilter] = React.useState<LastTransactionFilterType>('swap');

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    useUserTrades();

  const allTrades = data?.pages.flatMap(page => page.data) || [];

  const renderItem = ({
    item,
    index,
  }: {
    item: IMarketTrade;
    index: number;
  }) => {
    if (filter !== 'swap') return null;

    // Date Header Logic
    const currentDate = dayjs(item.executedAt)
      .locale(i18n.language)
      .format('D MMMM YYYY');
    const prevDate =
      index > 0
        ? dayjs(allTrades[index - 1].executedAt)
            .locale(i18n.language)
            .format('D MMMM YYYY')
        : null;

    const showDateHeader = index === 0 || currentDate !== prevDate;

    // Swap Logic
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
      <View>
        {showDateHeader && (
          <Text style={styles.sectionHeader}>{currentDate}</Text>
        )}
        <View style={styles.itemContainer}>
          <Swap
            from={fromName}
            to={toName}
            fromImage={fromImage}
            toImage={toImage}
            amountText={receivedText}
            valueText={spentText}
            time={dayjs(item.executedAt)
              .locale(i18n.language)
              .format('D MMMM YYYY, HH:mm:ss')}
            tradePair={`${baseName}/${quoteName}`}
            lastPrice={`${Number(item.price).toLocaleString()} ${quoteName}`}
            onPress={() => navigateTo('SwapDetailScreen', { trade: item })}
          />
        </View>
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
        <FlatList
          data={allTrades}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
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
    color: COLORS.white,
    fontSize: moderateScale(13),
    fontFamily: 'Inter-SemiBold',
    marginBottom: verticalScale(12),
    marginTop: verticalScale(8),
    marginLeft: horizontalScale(4),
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
