import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  ListRenderItemInfo,
  Pressable,
  RefreshControl,
  Text,
  View,
} from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import Button from '../../../components/Button';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { ekranStili, useRenk, type RenkFn } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import {
  deleteCaravanItem,
  getCaravanItems,
  getCurrentCaravanItems,
} from '../../../services/admin/caravanManagement/caravanManagement.service';
import {
  AdminCaravanItem,
  CaravanItemStatus,
} from '../../../services/admin/caravanManagement/caravanManagement.types';
import {
  AdminHeader,
  HeroCard,
  MetricChip,
  StateCard,
  formatAdminDateTime,
  resolveErrorMessage,
} from './CaravanAdminShared';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

const PAGE_SIZE = 20;

type CaravanListMode = 'current' | 'all';

const getStatusColors = (
  status: CaravanItemStatus | undefined,
  r: RenkFn,
) => {
  switch (status) {
    case 'ACTIVE':
      return {
        backgroundColor: r('vurgu', K.primaryDark, 0.2),
        textColor: r('vurgu', K.cyan),
      };
    case 'SCHEDULED':
      return {
        backgroundColor: r('girdi', K.white10),
        textColor: r('amber', K.secondary),
      };
    case 'ENDED':
      return {
        backgroundColor: r('girdi', K.white10),
        textColor: r('soluk', K.textMutedDark),
      };
    case 'CANCELED':
      return {
        backgroundColor: r('zarar', K.errorOpacity, 0.4),
        textColor: r('zarar', K.error),
      };
    default:
      return {
        backgroundColor: r('girdi', K.white10),
        textColor: r('soluk', K.textMutedDark),
      };
  }
};

const CaravanItemsListScreen = () => {
  const { theme } = useTheme();
  const r = useRenk();
  const styles = useStyles();
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();
  const [mode, setMode] = useState<CaravanListMode>('current');
  const [items, setItems] = useState<AdminCaravanItem[]>([]);
  const [cursor, setCursor] = useState<string | undefined>(undefined);
  const [initialLoading, setInitialLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadItems = async (
    nextMode: CaravanListMode,
    action: 'initial' | 'refresh' | 'more',
  ) => {
    const nextCursor = action === 'more' ? cursor : undefined;

    try {
      if (action === 'initial') setInitialLoading(true);
      if (action === 'refresh') setRefreshing(true);
      if (action === 'more') setLoadingMore(true);

      const response =
        nextMode === 'current'
          ? await getCurrentCaravanItems({ cursor: nextCursor, limit: PAGE_SIZE })
          : await getCaravanItems({ cursor: nextCursor, limit: PAGE_SIZE });

      setCursor(response.cursor);
      setErrorMessage(null);
      setItems(previous =>
        action === 'more' ? [...previous, ...response.data] : response.data,
      );
    } catch (error) {
      if (action !== 'more') {
        setItems([]);
        setCursor(undefined);
      }
      setErrorMessage(
        resolveErrorMessage(error, 'Caravan items could not be loaded.'),
      );
    } finally {
      if (action === 'initial') setInitialLoading(false);
      if (action === 'refresh') setRefreshing(false);
      if (action === 'more') setLoadingMore(false);
    }
  };

  useEffect(() => {
    if (isFocused) {
      loadItems(mode, 'initial');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFocused, mode]);

  const handleDelete = (item: AdminCaravanItem) => {
    Alert.alert(
      'Delete Caravan Item',
      `${item.name} will be removed from caravan management.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteCaravanItem(item.id);
              await loadItems(mode, 'refresh');
            } catch (error) {
              Alert.alert(
                'Delete Failed',
                resolveErrorMessage(error, 'Caravan item could not be deleted.'),
              );
            }
          },
        },
      ],
    );
  };

  const renderItem = ({ item }: ListRenderItemInfo<AdminCaravanItem>) => {
    const statusColors = getStatusColors(item.status, r);

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderCopy}>
            <Text style={[styles.cardTitle, { color: r('metin', K.white2) }]}>
              {item.name}
            </Text>
            <Text
              style={[
                styles.cardSubtitle,
                { color: r('metinYumusak', K.textMutedDark) },
              ]}
            >
              {mode === 'current'
                ? 'Visible in the current caravan feed.'
                : 'Full caravan management timeline.'}
            </Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: statusColors.backgroundColor },
            ]}
          >
            <Text style={[styles.statusBadgeText, { color: statusColors.textColor }]}>
              {item.status || 'UNKNOWN'}
            </Text>
          </View>
        </View>

        <View style={styles.metricsRow}>
          <MetricChip
            label="Item ID"
            value={item.itemId.slice(0, 8)}
            theme={theme}
          />
          <MetricChip
            label="Price"
            value={`${item.defaultPriceCurrency} ${item.defaultPrice}`}
            theme={theme}
          />
          <MetricChip
            label="Updated"
            value={item.updatedAt ? formatAdminDateTime(item.updatedAt) : 'Not available'}
            theme={theme}
          />
        </View>

        <Text style={[styles.metaText, { color: r('soluk', K.textMutedDark) }]}>
          Starts: {formatAdminDateTime(item.startsAt)}
        </Text>
        <Text style={[styles.metaText, { color: r('soluk', K.textMutedDark) }]}>
          Ends: {formatAdminDateTime(item.endsAt)}
        </Text>
        <Text style={[styles.metaText, { color: r('soluk', K.textMutedDark) }]}>
          Google: {item.googleProductId}
        </Text>
        <Text style={[styles.metaText, { color: r('soluk', K.textMutedDark) }]}>
          Apple: {item.appleProductId}
        </Text>

        <View style={styles.actionsRow}>
          <Pressable
            onPress={() =>
              navigation.navigate('CaravanItemForm', {
                mode: 'edit',
                caravanItemId: item.id,
              })
            }
            style={[styles.actionButton, { borderColor: r('cizgi', K.white10) }]}
          >
            <Text style={[styles.actionText, { color: r('metin', K.white2) }]}>
              Edit
            </Text>
          </Pressable>
          <Pressable
            onPress={() => handleDelete(item)}
            style={[
              styles.actionButton,
              { borderColor: r('zarar', K.errorOpacity, 0.4) },
            ]}
          >
            <Text style={[styles.actionText, { color: r('zarar', K.error) }]}>
              Delete
            </Text>
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <AdminHeader
        title="Caravan Items"
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Caravan Items', body: 'Limited-time items available for purchase through the caravan shop.' },
          { title: 'Scheduling', body: 'Each item has a start and end date. Items are only visible to users within their scheduled window.' },
          { title: 'Stock', body: 'Set a stock limit to create scarcity. Once sold out, the item becomes unavailable even within its schedule.' },
        ]}
      />
      <FlatList
        data={items}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        onEndReached={() => {
          if (!loadingMore && cursor) {
            loadItems(mode, 'more');
          }
        }}
        onEndReachedThreshold={0.3}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadItems(mode, 'refresh')}
            tintColor={r('vurgu', K.cyan)}
          />
        }
        ListHeaderComponent={
          <View>
            <HeroCard
              title="Caravan Items"
              description="Manage current and full caravan item records. Use the mode switch to review only current items or the complete list."
              theme={theme}
            />
            <View style={styles.toggleRow}>
              <Pressable
                onPress={() => setMode('current')}
                style={[
                  styles.toggle,
                  {
                    backgroundColor:
                      mode === 'current'
                        ? r('vurgu', K.primaryDark, 0.2)
                        : r('girdi', K.white10),
                  },
                ]}
              >
                <Text
                  style={[
                    styles.toggleText,
                    {
                      color:
                        mode === 'current'
                          ? r('vurgu', K.cyan)
                          : r('soluk', K.textMutedDark),
                    },
                  ]}
                >
                  Current
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setMode('all')}
                style={[
                  styles.toggle,
                  {
                    backgroundColor:
                      mode === 'all'
                        ? r('vurgu', K.primaryDark, 0.2)
                        : r('girdi', K.white10),
                  },
                ]}
              >
                <Text
                  style={[
                    styles.toggleText,
                    {
                      color:
                        mode === 'all'
                          ? r('vurgu', K.cyan)
                          : r('soluk', K.textMutedDark),
                    },
                  ]}
                >
                  All Items
                </Text>
              </Pressable>
            </View>
            <Button
              label="Create Caravan Item"
              onPress={() => navigation.navigate('CaravanItemForm', { mode: 'create' })}
              style={[styles.primaryButton]}
            />
          </View>
        }
        ListEmptyComponent={
          initialLoading ? (
            <StateCard
              theme={theme}
              title="Loading caravan items"
              description="Fetching caravan item records from the backend."
              loading
            />
          ) : (
            <StateCard
              theme={theme}
              title="No caravan items"
              description={
                errorMessage ??
                'Create the first caravan item to manage time-boxed item sales.'
              }
            />
          )
        }
        ListFooterComponent={
          loadingMore ? (
            <View style={styles.footerLoader}>
              <ActivityIndicator size="small" color={r('vurgu', K.cyan)} />
            </View>
          ) : null
        }
      />
    </View>
  );
};

const useStyles = ekranStili(r => ({
  actionButton: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: horizontalScale(14),
    paddingVertical: verticalScale(9),
  },
  actionText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(12),
  },
  actionsRow: {
    flexDirection: 'row',
    gap: horizontalScale(10),
    marginTop: verticalScale(16),
  },
  card: {
    backgroundColor: r('kart', K.cardBg),
    borderColor: r('vurgu', K.cyan20, 0.2),
    borderRadius: moderateScale(24),
    borderWidth: 1,
    marginBottom: verticalScale(14),
    padding: horizontalScale(18),
  },
  cardHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardHeaderCopy: {
    flex: 1,
    paddingRight: horizontalScale(10),
  },
  cardSubtitle: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    marginTop: verticalScale(8),
  },
  cardTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(18),
  },
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: verticalScale(40),
    paddingHorizontal: horizontalScale(20),
  },
  footerLoader: {
    paddingBottom: verticalScale(28),
    paddingTop: verticalScale(10),
  },
  metaText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    marginTop: verticalScale(10),
  },
  metricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: horizontalScale(10),
    marginTop: verticalScale(18),
  },
  primaryButton: {
    marginBottom: verticalScale(18),
    marginTop: verticalScale(16),
  },
  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(8),
  },
  statusBadgeText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(10),
    letterSpacing: 0.3,
  },
  toggle: {
    borderRadius: 999,
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(10),
  },
  toggleRow: {
    flexDirection: 'row',
    gap: horizontalScale(10),
    marginBottom: verticalScale(8),
    marginTop: verticalScale(16),
  },
  toggleText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(12),
  },
}));

export default CaravanItemsListScreen;
