import {
  FlatList,
  FlatListProps,
  StyleProp,
  StyleSheet,
  ViewStyle,
  ActivityIndicator,
  View,
} from 'react-native';
import ItemCard from './ItemCard';
import { verticalScale } from '../../../utils/metrics';
import { IStoreItem } from '../../../services/store-item/storeItem.types';
import { StoreItemsEmpty } from './StoreItemsEmpty';

type ItemListProps = {
  items: IStoreItem[];
  style?: StyleProp<ViewStyle>;
  fetchNextPage?: () => void;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
};

const ItemList: React.FC<
  ItemListProps & Omit<FlatListProps<IStoreItem>, 'data' | 'renderItem'>
> = ({
  items,
  style,
  fetchNextPage,
  hasNextPage,
  isFetchingNextPage,
  refreshing,
  onRefresh,
  ...rest
}) => {
  const renderItem = ({ item }: { item: IStoreItem }) => <ItemCard {...item} />;

  return (
    <FlatList
      style={[{ flex: 1 }, style]}
      data={items}
      keyExtractor={item => item.id}
      renderItem={renderItem}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
      overScrollMode="never"
      ListEmptyComponent={<StoreItemsEmpty />}
      onEndReached={() => {
        if (hasNextPage && fetchNextPage) {
          fetchNextPage();
        }
      }}
      onEndReachedThreshold={0.5}
      ListFooterComponent={
        isFetchingNextPage ? (
          <View style={styles.footer}>
            <ActivityIndicator size="small" />
          </View>
        ) : null
      }
      refreshing={refreshing}
      onRefresh={onRefresh}
      {...rest}
    />
  );
};

export default ItemList;

const styles = StyleSheet.create({
  contentContainer: {
    gap: verticalScale(8),
    paddingBottom: verticalScale(16),
  },
  footer: {
    paddingVertical: verticalScale(16),
    alignItems: 'center',
    justifyContent: 'center',
  },
});
