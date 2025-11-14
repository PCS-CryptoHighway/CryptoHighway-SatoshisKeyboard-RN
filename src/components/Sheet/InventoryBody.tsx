import React from 'react';
import { Text, View, StyleSheet, FlatList, Image } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { useUserItems } from '../../hook/inventory/inventory.hook';
import { IUserItem } from '../../services/inventory/inventory.types';
import { InventoryEmptyState } from './InventoryEmptyState';
import { ItemCard } from './ItemCard';
import { SheetAPI } from '../../store/sheetStore';
import { OpenMerchantBody } from './OpenMerchantBody';

type Props = { id: string };

export const InventoryBody: React.FC<Props> = ({ id }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { data, isLoading, fetchNextPage, hasNextPage } = useUserItems();

  const items = data?.pages.flatMap(p => p.data) ?? [];

  const handleItemPress = (item: IUserItem) => {
    SheetAPI.close(id);
    SheetAPI.open(
      'custom',
      {
        render: newId => <OpenMerchantBody id={newId} item={item} />,
      },
      {
        allowBackdropClose: true,
      },
    );
  };

  const renderItem = ({ item }: { item: IUserItem }) => (
    <ItemCard item={item} onPress={() => handleItemPress(item)} />
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View
          style={[styles.titleBox, { borderBottomColor: theme.colors.primary }]}
        >
          <Text style={[styles.title, { color: theme.colors.onBackground }]}>
            {t('inventory.title')}
          </Text>
        </View>
      </View>

      {items.length === 0 && !isLoading ? (
        <InventoryEmptyState />
      ) : (
        <FlatList
          data={items}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          onEndReached={() => {
            if (hasNextPage && !isLoading) {
              fetchNextPage();
            }
          }}
          onEndReachedThreshold={0.5}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: verticalScale(20),
    marginBottom: verticalScale(32),
    alignItems: 'center',
  },
  titleBox: {
    width: horizontalScale(120),
    height: verticalScale(40),
    borderBottomWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: moderateScale(16),
    fontFamily: 'DMSans-SemiBold',
  },
  listContent: {
    paddingBottom: verticalScale(20),
    alignItems: 'center',
    gap: verticalScale(8),
  },
});
