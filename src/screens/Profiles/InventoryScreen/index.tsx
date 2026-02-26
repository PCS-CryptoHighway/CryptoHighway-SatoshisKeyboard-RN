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
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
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
  const { theme } = useTheme();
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
            { tintColor: theme.colors.onBackground + '40' },
          ]}
        />
        <Text
          style={[
            styles.emptyTitle,
            { color: theme.colors.onBackground + '90' },
          ]}
        >
          {t('profileScreen.inventory.empty_state')}
        </Text>
        <Text
          style={[styles.emptySubtitle, { color: theme.colors.text.muted2 }]}
        >
          {t('profileScreen.inventory.empty_description')}
        </Text>
      </View>
    );
  }, [isLoading, theme.colors, t]);

  const ListFooterComponent = useCallback(() => {
    if (!isFetchingNextPage) return <Spacer height={verticalScale(20)} />;
    return (
      <View style={styles.footerContainer}>
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  }, [isFetchingNextPage, theme.colors]);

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
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <SubHeader
        style={styles.subHeader}
        onCurrencyPress={() => navigation.navigate('Wallet')}
      />

      <BackHeader
        onPress={() => navigation.goBack()}
        style={styles.backHeader}
      />

      {isLoading && userItems.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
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
              tintColor={theme.colors.primary}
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
