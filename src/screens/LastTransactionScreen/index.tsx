import React from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  Pressable,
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
import { LastTransactionFilterType, TimeOrderFilterType } from './types';
import { ekranStili, useRenk } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';
import Swap from './components/Swap';
import TimeCard from './components/TimeCard';
import {
  useUserOrdersHistory,
  useTradePairs,
  useUserTrades,
} from '../../hook/marketplace/marketplace.hook';
import {
  IMarketOrder,
  IMarketTrade,
  MarketOrderStatus,
} from '../../services/marketplace/marketplace.types';
import dayjs from 'dayjs';
import 'dayjs/locale/tr';
import 'dayjs/locale/en';
import { kurEtiketi } from '../../sk/para/kurAdi';
import { yumusakParaMi } from '../../sk/para/yumusakPara';
import { p1xMetni, seciliParaDili } from '../../sk/para/sanalDolar';

const LastTransactionScreen = () => {
  const r = useRenk();
  const styles = useStyles();
  const { top } = useSafeAreaInsets();
  const { t, i18n } = useTranslation();
  const { goBack, navigateTo } = useAppNavigation();
  const [filter, setFilter] = React.useState<LastTransactionFilterType>('swap');
  const [timeFilter, setTimeFilter] = React.useState<TimeOrderFilterType>('open');

  const {
    data: tradesData,
    fetchNextPage: fetchNextTrades,
    hasNextPage: hasNextTrades,
    isFetchingNextPage: isFetchingNextTrades,
    isLoading: isTradesLoading,
  } = useUserTrades();

  const {
    data: ordersData,
    fetchNextPage: fetchNextOrders,
    hasNextPage: hasNextOrders,
    isFetchingNextPage: isFetchingNextOrders,
    isLoading: isOrdersLoading,
  } = useUserOrdersHistory(filter === 'time');
  const { data: tradePairs } = useTradePairs();

  const allTrades = tradesData?.pages.flatMap(page => page.data) || [];
  const allOrders = ordersData?.pages.flatMap(page => page.data) || [];
  const pairMap = React.useMemo(
    () => new Map((tradePairs ?? []).map(pair => [pair.id, pair])),
    [tradePairs],
  );

  const isTurkish = i18n.language?.toLowerCase().startsWith('tr');
  const timeFilterLabels = React.useMemo(
    () =>
      isTurkish
        ? {
            open: 'Acik Olan',
            filled: 'Dolmus Olan',
            closedExpired: 'Kapanmis / Suresi Gecmis',
          }
        : {
            open: 'Open',
            filled: 'Filled',
            closedExpired: 'Closed / Expired',
          },
    [isTurkish],
  );

  const filteredOrders = React.useMemo(() => {
    const now = dayjs();

    return allOrders.filter(order => {
      const status = order.status as MarketOrderStatus;
      const isExpiredByTime =
        !!order.expiresAt &&
        dayjs(order.expiresAt).isValid() &&
        dayjs(order.expiresAt).isBefore(now) &&
        (status === 'OPEN' ||
          status === 'PARTIAL' ||
          status === 'PARTIALLY_FILLED');

      if (timeFilter === 'open') {
        return (
          status === 'OPEN' ||
          status === 'PARTIAL' ||
          status === 'PARTIALLY_FILLED'
        );
      }

      if (timeFilter === 'filled') {
        return status === 'FILLED';
      }

      return status === 'CANCELLED' || status === 'EXPIRED' || isExpiredByTime;
    });
  }, [allOrders, timeFilter]);

  const renderSwapItem = ({
    item,
    index,
  }: {
    item: IMarketTrade;
    index: number;
  }) => {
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

    const isBuyer = item.role === 'buyer';

    // İşlem geçmişi kotayı adla taşır (Server `market.trade.service.ts` `?? 'P1X'`):
    // yumuşak parada ad VIRTUAL $ / SANAL $, tutar P1X defteri → sanal $ (÷100).
    const yumusak = yumusakParaMi(item.quoteItemName);
    const quoteName = kurEtiketi(item.quoteItemName);
    const kotaMetni = (ham: string) =>
      yumusak ? p1xMetni(ham, seciliParaDili()) : `${Number(ham).toLocaleString()} ${quoteName}`;
    const quoteImage = item.quoteItemImageUrl ?? '';
    const baseName = item.baseItemName;
    const baseImage = item.baseItemImageUrl ?? '';

    const fromName = isBuyer ? quoteName : baseName;
    const toName = isBuyer ? baseName : quoteName;

    const fromImage = isBuyer ? quoteImage : baseImage;
    const toImage = isBuyer ? baseImage : quoteImage;

    let receivedText = '';
    let spentText = '';

    if (isBuyer) {
      receivedText = `+${item.quantity} ${baseName}`;
      spentText = `-${kotaMetni(item.totalAmount)}`;
    } else {
      receivedText = `+${kotaMetni(item.totalAmount)}`;
      spentText = `-${item.quantity} ${baseName}`;
    }

    return (
      <View>
        {showDateHeader && <Text style={styles.sectionHeader}>{currentDate}</Text>}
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
            lastPrice={kotaMetni(item.price)}
            onPress={() => navigateTo('SwapDetailScreen', { trade: item })}
          />
        </View>
      </View>
    );
  };

  const renderTimeItem = ({
    item,
    index,
  }: {
    item: IMarketOrder;
    index: number;
  }) => {
    const currentDate = dayjs(item.createdAt)
      .locale(i18n.language)
      .format('D MMMM YYYY');
    const prevDate =
      index > 0
        ? dayjs(filteredOrders[index - 1].createdAt)
            .locale(i18n.language)
            .format('D MMMM YYYY')
        : null;

    const showDateHeader = index === 0 || currentDate !== prevDate;
    const pair = pairMap.get(item.tradePairId);

    // Yumuşak para kodu aynen gider (TimeCard geçitten okur); eşya kotası adıyla.
    const quoteName = yumusakParaMi(pair?.quoteAsset)
      ? (pair?.quoteAsset ?? '')
      : kurEtiketi(pair?.quoteAsset, pair?.quoteItemName ?? 'ITEM');
    const baseName = pair?.baseItemName ?? item.tradePairId;
    const baseImage = pair?.baseItemImageUrl ?? null;
    const quoteImage = pair?.quoteItemImageUrl ?? null;

    const isBuy = item.side === 'BUY';
    // Yumuşak para kodu (TimeCard biçimi okur); ekranda VIRTUAL $ / SANAL $ (h.34).
    const quoteAdi = kurEtiketi(quoteName);
    const fromName = isBuy ? quoteAdi : baseName;
    const toName = isBuy ? baseName : quoteAdi;
    const fromImage = isBuy ? quoteImage : baseImage;
    const toImage = isBuy ? baseImage : quoteImage;
    const pairLabel = `${baseName}/${quoteAdi}`;

    return (
      <View>
        {showDateHeader && <Text style={styles.sectionHeader}>{currentDate}</Text>}
        <View style={styles.itemContainer}>
          <TimeCard
            order={item}
            pairLabel={pairLabel}
            from={fromName}
            to={toName}
            fromImage={fromImage}
            toImage={toImage}
            quoteLabel={quoteName}
            time={dayjs(item.createdAt)
              .locale(i18n.language)
              .format('D MMMM YYYY, HH:mm:ss')}
          />
        </View>
      </View>
    );
  };

  const isLoading = filter === 'time' ? isOrdersLoading : isTradesLoading;

  return (
    <View style={[styles.container, { paddingTop: top }]}>
      <BackHeader title={t('lastTransaction.title')} onPress={goBack} />
      <Filter filter={filter} setFilter={setFilter} />

      {filter === 'time' && (
        <View style={styles.secondaryFilterContainer}>
          <Pressable
            style={[
              styles.secondaryFilterItem,
              timeFilter === 'open' && styles.secondaryFilterItemFocused,
            ]}
            onPress={() => setTimeFilter('open')}
          >
            <Text
              style={[
                styles.secondaryFilterText,
                timeFilter === 'open' && styles.secondaryFilterTextFocused,
              ]}
            >
              {timeFilterLabels.open}
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.secondaryFilterItem,
              timeFilter === 'filled' && styles.secondaryFilterItemFocused,
            ]}
            onPress={() => setTimeFilter('filled')}
          >
            <Text
              style={[
                styles.secondaryFilterText,
                timeFilter === 'filled' && styles.secondaryFilterTextFocused,
              ]}
            >
              {timeFilterLabels.filled}
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.secondaryFilterItem,
              timeFilter === 'closedExpired' && styles.secondaryFilterItemFocused,
            ]}
            onPress={() => setTimeFilter('closedExpired')}
          >
            <Text
              style={[
                styles.secondaryFilterText,
                timeFilter === 'closedExpired' &&
                  styles.secondaryFilterTextFocused,
              ]}
            >
              {timeFilterLabels.closedExpired}
            </Text>
          </Pressable>
        </View>
      )}

      <View style={styles.divider} />

      {isLoading && !(filter === 'time' ? filteredOrders.length : allTrades.length) ? (
        <View style={styles.center}>
          <ActivityIndicator color={r('vurgu', K.cyan)} />
        </View>
      ) : filter === 'time' ? (
        <FlatList
          data={filteredOrders}
          keyExtractor={(item: IMarketOrder) => item.id}
          renderItem={renderTimeItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          onEndReached={() => {
            if (hasNextOrders) {
              fetchNextOrders();
            }
          }}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            isFetchingNextOrders ? (
              <ActivityIndicator
                color={r('vurgu', K.cyan)}
                style={styles.footerLoader}
              />
            ) : null
          }
        />
      ) : (
        <FlatList
          data={allTrades}
          keyExtractor={(item: IMarketTrade) => item.id}
          renderItem={renderSwapItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          onEndReached={() => {
            if (hasNextTrades) {
              fetchNextTrades();
            }
          }}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            isFetchingNextTrades ? (
              <ActivityIndicator
                color={r('vurgu', K.cyan)}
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

const useStyles = ekranStili(r => ({
  container: {
    flex: 1,
    paddingHorizontal: horizontalScale(16),
    backgroundColor: r('zemin', K.surface2Active),
  },
  divider: {
    height: 1,
    backgroundColor: r('cizgi', K.white5),
    marginHorizontal: -horizontalScale(16),
    marginBottom: verticalScale(16),
  },
  sectionHeader: {
    color: r('metin', K.white),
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
  secondaryFilterContainer: {
    flexDirection: 'row',
    gap: horizontalScale(8),
    paddingBottom: verticalScale(12),
    flexWrap: 'wrap',
  },
  secondaryFilterItem: {
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(9),
    borderRadius: moderateScale(24),
    backgroundColor: r('girdi', K.white5),
  },
  secondaryFilterItemFocused: {
    borderWidth: 1,
    borderColor: r('vurgu', K.cyan20, 0.2),
    backgroundColor: r('vurgu', K.cyan5, 0.05),
  },
  secondaryFilterText: {
    color: r('soluk', K.white60),
    fontSize: moderateScale(11),
    fontFamily: 'Inter-SemiBold',
  },
  secondaryFilterTextFocused: {
    color: r('vurgu', K.cyan),
  },
}));
