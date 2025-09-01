import {
  FlatList,
  FlatListProps,
  StyleProp,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import ItemCard from './ItemCard';
import { verticalScale } from '../../../utils/metrics';

type ItemListProps = {
  items: ItemCardView[];
  style?: StyleProp<ViewStyle>;
};

export type ItemCardView = {
  image: string;
  currency: string;
  amount: string;
  name: string;
  description: string;
  id: string;
};

const ItemList: React.FC<
  ItemListProps & Omit<FlatListProps<ItemCardView>, 'data' | 'renderItem'>
> = ({ items, style, ...rest }) => {
  const renderItem = ({ item }: { item: ItemCardView }) => {
    return <ItemCard {...item} />;
  };

  return (
    <FlatList
      style={{ flex: 1 }}
      data={items}
      keyExtractor={item => item.id}
      renderItem={renderItem}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
      overScrollMode="never"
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
});
