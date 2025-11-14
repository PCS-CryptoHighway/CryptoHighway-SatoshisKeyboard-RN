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
import { COLORS } from '../../theme/colors';
import { InventoryEmptyState } from './InventoryEmptyState';

type Props = { id: string };

export const InventoryBody: React.FC<Props> = ({ id }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { data, isLoading, fetchNextPage, hasNextPage } = useUserItems();

  const items: IUserItem[] = []; // data?.pages.flatMap(p => p.data) ?? []; // Geçici olarak empty state test için

  const renderItem = ({ item }: { item: IUserItem }) => (
    <View style={[styles.itemCard, { backgroundColor: COLORS.surfaceDark3 }]}>
      <Image
        source={{ uri: item.imageUrl }}
        style={styles.itemImage}
        resizeMode="cover"
      />
      <View style={styles.itemContent}>
        <Text style={[styles.itemName, { color: theme.colors.onBackground }]}>
          {item.name}
        </Text>
        <Text
          style={[styles.itemDescription, { color: theme.colors.text.muted2 }]}
        >
          {item.description}
        </Text>
      </View>
    </View>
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
    marginBottom: 0,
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
  },
  itemCard: {
    width: horizontalScale(360),
    height: verticalScale(50),
    borderRadius: moderateScale(4),
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(12),
    marginBottom: verticalScale(8),
  },
  itemImage: {
    width: moderateScale(30),
    height: moderateScale(30),
    borderRadius: moderateScale(4),
  },
  itemContent: {
    flex: 1,
    marginLeft: horizontalScale(12),
  },
  itemName: {
    fontSize: moderateScale(14),
    fontFamily: 'DMSans-Medium',
    marginBottom: verticalScale(2),
  },
  itemDescription: {
    fontSize: moderateScale(12),
    fontFamily: 'DMSans-Regular',
  },
});
