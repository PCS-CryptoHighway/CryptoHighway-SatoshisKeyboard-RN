import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  Image,
  RefreshControl,
} from 'react-native';
import React, { useCallback, useMemo, useState } from 'react';
import styles from './styles';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { verticalScale } from '../../../utils/metrics';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import SubHeader from '../../../components/SubHeader';
import BackHeader from '../../../components/BackHeader';
import InventoryPageItem from './InventoryPageItem';
import { useUserItems } from '../../../hook/inventory/inventory.hook';
import { ProfileStackParamList } from '../../../navigations/types';
import Spacer from '../../../components/Spacer';
import { useTranslation } from 'react-i18next';
import { IMAGES } from '../../../constants/images';

const InventoryScreen = () => {
  const r = useRenk();
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp<ProfileStackParamList>>();
  const [refreshing, setRefreshing] = useState(false);

  const {
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useUserItems();

  const userItems = useMemo(() => {
    return data?.pages.flatMap(page => page.data) ?? [];
  }, [data]);

  const renderItem = useCallback(
    ({ item }: { item: any }) => (
      <InventoryPageItem
        imageName={item.imageUrl}
        quantity={item.quantity}
        title={item.name}
        description={item.description}
      />
    ),
    [],
  );

  const ListEmptyComponent = useCallback(() => {
    if (isLoading) return null;
    return (
      <View style={styles.emptyContainer}>
        <Image
          source={IMAGES.box}
          style={[
            styles.emptyIcon,
            { tintColor: r('solukIkincil', K.white2 + '40', 0.25) },
          ]}
        />
        <Text
          style={[
            styles.emptyTitle,
            { color: r('soluk', K.white2 + '90', 0.56) },
          ]}
        >
          {t('profileScreen.inventory.empty_state')}
        </Text>
        <Text
          style={[styles.emptySubtitle, { color: r('soluk', K.textMutedDark2) }]}
        >
          {t('profileScreen.inventory.empty_description')}
        </Text>
      </View>
    );
  }, [isLoading, r, t]);

  const ListFooterComponent = useCallback(() => {
    if (!isFetchingNextPage) return <Spacer height={verticalScale(20)} />;
    return (
      <View style={styles.footerContainer}>
        <ActivityIndicator color={r('vurgu', K.cyan)} />
      </View>
    );
  }, [isFetchingNextPage, r]);

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  return (
    <View
      style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}
    >
      <SubHeader
        paraGizli
        style={styles.subHeader}
        onCurrencyPress={() => navigation.navigate('Wallet')}
      />

      <BackHeader
        onPress={() => navigation.goBack()}
        style={styles.backHeader}
      />

      {isLoading && userItems.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={r('vurgu', K.cyan)} />
        </View>
      ) : (
        <FlatList
          data={userItems}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={useCallback(
            () => (
              <Spacer height={verticalScale(8)} />
            ),
            [],
          )}
          ListEmptyComponent={ListEmptyComponent}
          ListFooterComponent={ListFooterComponent}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={r('vurgu', K.cyan)}
            />
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

export default InventoryScreen;
