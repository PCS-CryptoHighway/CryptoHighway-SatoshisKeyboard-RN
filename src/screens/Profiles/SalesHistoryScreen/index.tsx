import React, { useCallback, useState, useMemo } from 'react';
import {
  View,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Text,
} from 'react-native';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import styles from './styles';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import SubHeader from '../../../components/SubHeader';
import { horizontalScale, verticalScale } from '../../../utils/metrics';
import BackHeader from '../../../components/BackHeader';
import { ProfileStackParamList } from '../../../navigations/types';
import UnderlineSegmentedPicker from './UnderlineSegmentedPicker';
import TradeItem from '../ProfileScreen/TradeItem';
import InteractiveTradeItem from '../ProfileScreen/InteractiveTradeItem';
import Spacer from '../../../components/Spacer';
import { SheetAPI } from '../../../store/sheetStore';
import {
  useUserStoreItems,
  useUserStoreItemBids,
  useUserStoreBids,
  useHandleStoreItemBid,
  useCancelStoreBid,
} from '../../../hook/profile/sale.hook';
import { useDeleteStoreItem } from '../../../hook/terminal/terminal.hook';
import { IStoreItem } from '../../../services/store-item/storeItem.types';
import {
  IStoreItemBid,
  IStoreBid,
} from '../../../services/profile/profile.types';
import { kurEtiketi } from '../../../sk/para/kurAdi';
import { yumusakParaMi } from '../../../sk/para/yumusakPara';
import { p1xKisa, seciliParaDili } from '../../../sk/para/sanalDolar';

type SalesHistoryItem = IStoreItem | IStoreItemBid | IStoreBid;

const SalesHistoryScreen = () => {
  const r = useRenk();
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp<ProfileStackParamList>>();
  const [selectedTab, setSelectedTab] = useState(0);

  const tabs = useMemo(
    () => [
      t('profileScreen.sales.tabs.listings'),
      t('profileScreen.sales.tabs.incoming'),
      t('profileScreen.sales.tabs.outgoing'),
    ],
    [t],
  );

  const {
    data: listingsData,
    isLoading: isLoadingListings,
    refetch: refetchListings,
    isFetching: isFetchingListings,
    fetchNextPage: fetchNextListings,
    hasNextPage: hasNextListings,
  } = useUserStoreItems();

  const {
    data: incomingData,
    isLoading: isLoadingIncoming,
    refetch: refetchIncoming,
    isFetching: isFetchingIncoming,
    fetchNextPage: fetchNextIncoming,
    hasNextPage: hasNextIncoming,
  } = useUserStoreItemBids();

  const {
    data: outgoingData,
    isLoading: isLoadingOutgoing,
    refetch: refetchOutgoing,
    isFetching: isFetchingOutgoing,
    fetchNextPage: fetchNextOutgoing,
    hasNextPage: hasNextOutgoing,
  } = useUserStoreBids();
  const { mutate: cancelStoreBid } = useCancelStoreBid();

  const { mutate: handleBid } = useHandleStoreItemBid();
  const { mutate: deleteItem } = useDeleteStoreItem();

  const onRefresh = useCallback(() => {
    if (selectedTab === 0) refetchListings();
    else if (selectedTab === 1) refetchIncoming();
    else if (selectedTab === 2) refetchOutgoing();
  }, [selectedTab, refetchListings, refetchIncoming, refetchOutgoing]);

  const handleLoadMore = useCallback(() => {
    if (selectedTab === 0 && hasNextListings) fetchNextListings();
    else if (selectedTab === 1 && hasNextIncoming) fetchNextIncoming();
    else if (selectedTab === 2 && hasNextOutgoing) fetchNextOutgoing();
  }, [
    selectedTab,
    hasNextListings,
    hasNextIncoming,
    hasNextOutgoing,
    fetchNextListings,
    fetchNextIncoming,
    fetchNextOutgoing,
  ]);

  const listData = useMemo<SalesHistoryItem[]>(() => {
    if (selectedTab === 0)
      return (listingsData?.pages.flatMap(p => p.data) || []) as IStoreItem[];
    if (selectedTab === 1)
      return (incomingData?.pages.flatMap(p => p.data) ||
        []) as IStoreItemBid[];
    if (selectedTab === 2)
      return (outgoingData?.pages.flatMap(p => p.data) || []) as IStoreBid[];
    return [];
  }, [selectedTab, listingsData, incomingData, outgoingData]);

  // Mağaza ilanı/teklifi kendi parasıyla (Server `GameCurrency`): yumuşak parada P1X
  // defteri → kısa sanal $ (`$1.2K`, `$` bir kez — KARAR 52 g); GOLD/eşya adıyla.
  const formatPrice = (price: string | number, currency: string): string =>
    yumusakParaMi(currency) ? p1xKisa(price, seciliParaDili()) : `${price} ${kurEtiketi(currency)}`;

  const renderMainItem = ({ item }: { item: SalesHistoryItem }) => {
    if (selectedTab === 0) {
      const listingItem = item as IStoreItem;
      return (
        <TradeItem
          imageName={listingItem.imageUrl}
          tradeText={listingItem.name}
          quantity={listingItem.quantity ?? 1}
          price={formatPrice(listingItem.price, listingItem.currency)}
          onClose={() => deleteItem(listingItem.id)}
        />
      );
    }

    if (selectedTab === 1) {
      const incomingBid = item as IStoreItemBid;
      return (
        <InteractiveTradeItem
          isInteractive={true}
          imageName={incomingBid.storeItemImageUrl}
          tradeText={incomingBid.storeItemName}
          quantity={incomingBid.storeItemQuantity}
          price={formatPrice(
            incomingBid.storeItemPrice,
            incomingBid.storeItemCurrency,
          )}
          requestPrice={formatPrice(incomingBid.bid, incomingBid.currency)}
          onAccept={() =>
            handleBid({ bidId: incomingBid.id, action: 'accept' })
          }
          onReject={() =>
            handleBid({ bidId: incomingBid.id, action: 'reject' })
          }
        />
      );
    }

    const outgoingBid = item as IStoreBid;
    return (
      <InteractiveTradeItem
        isInteractive={false}
        imageName={outgoingBid.storeItemImageUrl}
        tradeText={outgoingBid.storeItemName}
        quantity={outgoingBid.storeItemQuantity}
        price={formatPrice(
          outgoingBid.storeItemPrice,
          outgoingBid.storeItemCurrency,
        )}
        requestPrice={formatPrice(outgoingBid.bid, outgoingBid.currency)}
        onPress={() => {
          const statusLabel =
            outgoingBid.status === 'ACCEPTED'
              ? t('salesHistory.bidDialog.accepted')
              : outgoingBid.status === 'REJECTED'
              ? t('salesHistory.bidDialog.rejected')
              : t('salesHistory.bidDialog.pending');

          const messageLines = [
            t('salesHistory.bidDialog.youBid', {
              price: formatPrice(outgoingBid.bid, outgoingBid.currency),
              item: outgoingBid.storeItemName,
              quantity: outgoingBid.storeItemQuantity,
            }),
            t('salesHistory.bidDialog.status', { status: statusLabel }),
          ];
          if (outgoingBid.note) {
            messageLines.push(t('salesHistory.bidDialog.note', { note: outgoingBid.note }));
          }

          SheetAPI.open(
            'dialog',
            {
              title: t('salesHistory.bidDialog.title'),
              message: messageLines.join('\n'),
              primary: {
                label: t('common.delete'),
                onPress: () => cancelStoreBid(outgoingBid.id),
              },
              secondary: { label: t('common.cancel'), onPress: () => {} },
            },
            { snapPoints: ['35%'] },
          );
        }}
      />
    );
  };

  const isLoading =
    selectedTab === 0
      ? isLoadingListings
      : selectedTab === 1
      ? isLoadingIncoming
      : isLoadingOutgoing;
  const isRefreshing =
    selectedTab === 0
      ? isFetchingListings
      : selectedTab === 1
      ? isFetchingIncoming
      : isFetchingOutgoing;

  return (
    <View
      style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}
    >
      <SubHeader
        paraGizli
        style={{ paddingLeft: horizontalScale(16) }}
        onCurrencyPress={() => navigation.navigate('Wallet')}
      />

      <BackHeader
        onPress={() => navigation.goBack()}
        style={{
          paddingHorizontal: horizontalScale(16),
          paddingTop: verticalScale(16),
        }}
      />

      <View
        style={{
          paddingHorizontal: horizontalScale(16),
          marginTop: verticalScale(10),
        }}
      >
        <UnderlineSegmentedPicker
          selection={selectedTab}
          items={tabs}
          onSelectionChange={setSelectedTab}
        />
      </View>

      <FlatList<SalesHistoryItem>
        data={listData}
        keyExtractor={item => item.id}
        renderItem={renderMainItem}
        contentContainerStyle={{
          paddingHorizontal: horizontalScale(16),
          paddingVertical: verticalScale(16),
        }}
        ItemSeparatorComponent={useCallback(
          () => (
            <Spacer height={verticalScale(8)} />
          ),
          [],
        )}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.4}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing && !isLoading}
            onRefresh={onRefresh}
            tintColor={r('vurgu', K.cyan)}
          />
        }
        ListEmptyComponent={useCallback(
          () => (
            <View style={styles.centerContainer}>
              {isLoading ? (
                <ActivityIndicator color={r('vurgu', K.cyan)} />
              ) : (
                <Text
                  style={[
                    styles.emptyText,
                    { color: r('soluk', K.textMutedDark2) },
                  ]}
                >
                  {t('profileScreen.sales.empty_state')}
                </Text>
              )}
            </View>
          ),
          [isLoading, r, t],
        )}
      />
    </View>
  );
};

export default SalesHistoryScreen;
