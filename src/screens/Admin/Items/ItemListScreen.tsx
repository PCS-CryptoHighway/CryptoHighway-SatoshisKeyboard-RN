import React, { useCallback, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  ListRenderItemInfo,
  Pressable,
  RefreshControl,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import Button from '../../../components/Button';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { ekranStili, useRenk, type RenkFn } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import {
  deleteItem,
  getCategories,
  getGames,
  getItems,
} from '../../../services/admin/catalogManagement/catalogManagement.service';
import {
  AdminCategory,
  AdminGame,
  AdminItem,
} from '../../../services/admin/catalogManagement/catalogManagement.types';
import {
  AdminHeader,
  HeroCard,
  MetricChip,
  StateCard,
  formatAdminDateTime,
  resolveErrorMessage,
} from '../Caravan/CaravanAdminShared';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

const getStatusColors = (status: AdminItem['status'], r: RenkFn) => {
  if (status === 'ACTIVE') {
    return {
      backgroundColor: r('vurgu', K.primaryDark, 0.2),
      textColor: r('vurgu', K.cyan),
    };
  }

  return {
    backgroundColor: r('girdi', K.white10),
    textColor: r('soluk', K.textMutedDark),
  };
};

const ItemListScreen = () => {
  const { theme } = useTheme();
  const r = useRenk();
  const styles = useStyles();
  const navigation = useNavigation<any>();
  const [items, setItems] = useState<AdminItem[]>([]);
  const [games, setGames] = useState<AdminGame[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadCatalog = async (mode: 'initial' | 'refresh') => {
    try {
      if (mode === 'initial') setLoading(true);
      if (mode === 'refresh') setRefreshing(true);

      const [itemsResponse, gamesResponse, categoriesResponse] = await Promise.all([
        getItems(),
        getGames(),
        getCategories(),
      ]);

      setItems(itemsResponse);
      setGames(gamesResponse);
      setCategories(categoriesResponse);
      setErrorMessage(null);
    } catch (error) {
      setItems([]);
      setGames([]);
      setCategories([]);
      setErrorMessage(resolveErrorMessage(error, 'Items could not be loaded.'));
    } finally {
      if (mode === 'initial') setLoading(false);
      if (mode === 'refresh') setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadCatalog('initial');
    }, []),
  );

  const gameNameMap = useMemo(
    () => new Map(games.map(game => [game.id, game.name])),
    [games],
  );
  const categoryNameMap = useMemo(
    () => new Map(categories.map(category => [category.id, category.name])),
    [categories],
  );

  const handleDelete = (item: AdminItem) => {
    Alert.alert('Delete Item', `${item.name} will be removed from the item catalog.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteItem(item.id);
            await loadCatalog('refresh');
          } catch (error) {
            Alert.alert(
              'Delete Failed',
              resolveErrorMessage(error, 'Item could not be deleted.'),
            );
          }
        },
      },
    ]);
  };

  const renderItem = ({ item }: ListRenderItemInfo<AdminItem>) => {
    const statusColors = getStatusColors(item.status, r);
    const gameName = item.gameId ? gameNameMap.get(item.gameId) : undefined;
    const categoryName = item.categoryId ? categoryNameMap.get(item.categoryId) : undefined;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardCopy}>
            <Text style={[styles.cardTitle, { color: r('metin', K.white2) }]}>
              {item.name}
            </Text>
            <Text style={[styles.cardSubtitle, { color: r('metinYumusak', K.textMutedDark) }]}>
              {item.itemCode}
            </Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: statusColors.backgroundColor },
            ]}
          >
            <Text style={[styles.statusText, { color: statusColors.textColor }]}>
              {item.status}
            </Text>
          </View>
        </View>

        <Text style={[styles.description, { color: r('metinYumusak', K.textMutedDark) }]}>
          {item.description}
        </Text>

        <View style={styles.metricsRow}>
          <MetricChip label="Consumable" value={item.consumable ? 'Yes' : 'No'} theme={theme} />
          <MetricChip
            label="Game"
            value={gameName || 'Unassigned'}
            theme={theme}
          />
          <MetricChip
            label="Category"
            value={categoryName || 'Unassigned'}
            theme={theme}
          />
        </View>

        <Text style={[styles.metaText, { color: r('soluk', K.textMutedDark) }]} numberOfLines={1}>
          Image: {item.imageUrl}
        </Text>
        <Text style={[styles.metaText, { color: r('soluk', K.textMutedDark) }]}>
          Updated: {item.updatedAt ? formatAdminDateTime(item.updatedAt) : 'Not available'}
        </Text>

        <View style={styles.actionsRow}>
          <Pressable
            onPress={() =>
              navigation.navigate('ItemForm', {
                mode: 'edit',
                itemId: item.id,
                initialItem: item,
              })
            }
            style={[styles.actionButton, { borderColor: r('cizgi', K.white10) }]}
          >
            <Text style={[styles.actionText, { color: r('metin', K.white2) }]}>Edit</Text>
          </Pressable>
          <Pressable
            onPress={() => handleDelete(item)}
            style={[styles.actionButton, { borderColor: r('zarar', K.errorOpacity, 0.4) }]}
          >
            <Text style={[styles.actionText, { color: r('zarar', K.error) }]}>Delete</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  const activeCount = items.filter(item => item.status === 'ACTIVE').length;
  const consumableCount = items.filter(item => item.consumable).length;

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <AdminHeader
        title="Item Management"
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Item List', body: 'Browse all inventory items in the catalog with their game associations and status.' },
          { title: 'Create', body: 'Add new items with name, code, image, game link, and optional category assignment.' },
          { title: 'Consumable Flag', body: 'Consumable items are used up after one use. Non-consumable items persist in the user inventory.' },
        ]}
      />

      <FlatList
        data={items}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl
            tintColor={r('vurgu', K.cyan)}
            refreshing={refreshing}
            onRefresh={() => loadCatalog('refresh')}
          />
        }
        ListHeaderComponent={
          <View style={styles.content}>
            <HeroCard
              title="Item catalog"
              description="Manage inventory definitions, game links and category assignments used across the app."
              theme={theme}
            >
              <View style={styles.heroMetrics}>
                <MetricChip label="Total" value={String(items.length)} theme={theme} />
                <MetricChip label="Active" value={String(activeCount)} theme={theme} />
                <MetricChip label="Consumable" value={String(consumableCount)} theme={theme} />
              </View>
            </HeroCard>

            <Button
              label="Create Item"
              onPress={() => navigation.navigate('ItemForm', { mode: 'create' })}
              style={[styles.primaryButton]}
            />

            {loading ? (
              <StateCard
                theme={theme}
                title="Loading items"
                description="Item records are being fetched from the backend."
                loading
              />
            ) : null}

            {!loading && errorMessage ? (
              <StateCard
                theme={theme}
                title="Item list unavailable"
                description={errorMessage}
              />
            ) : null}

            {!loading && !errorMessage && items.length === 0 ? (
              <StateCard
                theme={theme}
                title="No items yet"
                description="Create the first item to populate the inventory catalog."
              />
            ) : null}
          </View>
        }
        ListFooterComponent={<View style={styles.footerSpacing} />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const useStyles = ekranStili(r => ({
  container: { flex: 1 },
  listContent: { paddingBottom: verticalScale(32) },
  content: {
    paddingHorizontal: horizontalScale(20),
    gap: verticalScale(16),
  },
  heroMetrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: horizontalScale(10),
    marginTop: verticalScale(16),
  },
  primaryButton: {
    backgroundColor: r('vurgu', K.primary),
    borderRadius: moderateScale(18),
  },
  card: {
    marginHorizontal: horizontalScale(20),
    marginTop: verticalScale(14),
    padding: horizontalScale(18),
    borderRadius: moderateScale(22),
    backgroundColor: r('kart', K.cardBg),
    borderWidth: 1,
    borderColor: r('cizgi', K.white10),
    gap: verticalScale(12),
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: horizontalScale(12),
  },
  cardCopy: { flex: 1 },
  cardTitle: {
    fontSize: moderateScale(18),
    fontFamily: 'Inter-Bold',
  },
  cardSubtitle: {
    marginTop: verticalScale(6),
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Medium',
  },
  description: {
    fontSize: moderateScale(14),
    lineHeight: moderateScale(20),
    fontFamily: 'Inter-Regular',
  },
  metricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: horizontalScale(10),
  },
  metaText: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Regular',
  },
  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(8),
  },
  statusText: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Bold',
    letterSpacing: 0.3,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: horizontalScale(10),
  },
  actionButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: moderateScale(16),
    paddingVertical: verticalScale(14),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: r('girdi', K.surface2),
  },
  actionText: {
    fontSize: moderateScale(14),
    fontFamily: 'Inter-Bold',
  },
  footerSpacing: {
    height: verticalScale(24),
  },
}));

export default ItemListScreen;
