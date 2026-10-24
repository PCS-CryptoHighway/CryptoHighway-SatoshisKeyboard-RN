import React, { useMemo } from 'react';
import { Text, View, StyleSheet, ActivityIndicator } from 'react-native';
import { BottomSheetFlatList } from '@gorhom/bottom-sheet';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { useUserItems } from '../../hook/inventory/inventory.hook';
import { IUserItem, satilabilirMi, seviyeliIlanRedi } from '../../services/inventory/inventory.types';
import { InventoryEmptyState } from './InventoryEmptyState';
import { ItemCard } from './ItemCard';
import { SheetAPI } from '../../store/sheetStore';
import { OpenMerchantBody } from './OpenMerchantBody';

type Props = { id: string };

export const InventoryBody: React.FC<Props> = ({ id: _id }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { data, isLoading, fetchNextPage, hasNextPage } = useUserItems();

  const { items, seviyeliVar } = useMemo(() => {
    const list = data?.pages.flatMap(p => p.data) ?? [];
    // iOS CreateStoreItem/ItemStageView (6088f81c): SK klavye/Master/kozmetik sunulmaz (KARAR 46).
    // +N eşya süzülür ama sebebi boş hâlde yazılır (iOS 437-I `seviyeliIlanRedi`).
    return { items: list.filter(satilabilirMi), seviyeliVar: list.some(seviyeliIlanRedi) };
  }, [data]);

  const handleItemPress = (item: IUserItem) => {
    SheetAPI.replace(
      'custom',
      {
        render: newId => <OpenMerchantBody id={newId} item={item} />,
      },
      {
        allowBackdropClose: true,
        snapPoints: ['65%', '95%'],
        initialSnapIndex: 0,
      },
    );
  };

  const renderItem = ({ item }: { item: IUserItem }) => (
    <ItemCard item={item} onPress={() => handleItemPress(item)} />
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <View
        style={[styles.titleBox, { borderBottomColor: theme.colors.primary }]}
      >
        <Text style={[styles.title, { color: theme.colors.onBackground }]}>
          {t('inventory.title')}
        </Text>
      </View>
    </View>
  );

  return (
    <BottomSheetFlatList
      style={styles.list}
      data={items}
      renderItem={renderItem}
      keyExtractor={(item: IUserItem) => item.id}
      ListHeaderComponent={renderHeader()}
      ListEmptyComponent={
        isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
          </View>
        ) : (
          <View style={styles.emptyStateContainer}>
            <InventoryEmptyState seviyeli={seviyeliVar} />
          </View>
        )
      }
      contentContainerStyle={styles.listContent}
      nestedScrollEnabled
      keyboardShouldPersistTaps="handled"
      onEndReached={() => {
        if (hasNextPage && !isLoading) {
          fetchNextPage();
        }
      }}
      onEndReachedThreshold={0.5}
      showsVerticalScrollIndicator={false}
    />
  );
};

const styles = StyleSheet.create({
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
    fontFamily: 'Inter-SemiBold',
  },
  list: {
    flex: 1,
    alignSelf: 'stretch',
  },
  listContent: {
    paddingBottom: verticalScale(20),
    paddingHorizontal: horizontalScale(16),
    gap: verticalScale(8),
  },
  emptyStateContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(40),
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(60),
  },
});
