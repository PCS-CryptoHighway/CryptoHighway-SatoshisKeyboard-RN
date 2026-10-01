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
import { ekranStili, useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import {
  deleteTopUp,
  getTopUps,
} from '../../../services/admin/caravanManagement/caravanManagement.service';
import { AdminTopUp } from '../../../services/admin/caravanManagement/caravanManagement.types';
import {
  AdminHeader,
  HeroCard,
  MetricChip,
  StateCard,
  resolveErrorMessage,
} from './CaravanAdminShared';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

const PAGE_SIZE = 20;

const TopUpsListScreen = () => {
  const { theme } = useTheme();
  const r = useRenk();
  const styles = useStyles();
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();
  const [items, setItems] = useState<AdminTopUp[]>([]);
  const [cursor, setCursor] = useState<string | undefined>(undefined);
  const [initialLoading, setInitialLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadItems = async (mode: 'initial' | 'refresh' | 'more') => {
    const nextCursor = mode === 'more' ? cursor : undefined;

    try {
      if (mode === 'initial') setInitialLoading(true);
      if (mode === 'refresh') setRefreshing(true);
      if (mode === 'more') setLoadingMore(true);

      const response = await getTopUps({
        cursor: nextCursor,
        limit: PAGE_SIZE,
      });

      setCursor(response.cursor);
      setErrorMessage(null);
      setItems(previous =>
        mode === 'more' ? [...previous, ...response.data] : response.data,
      );
    } catch (error) {
      if (mode !== 'more') {
        setItems([]);
        setCursor(undefined);
      }
      setErrorMessage(resolveErrorMessage(error, 'Top-ups could not be loaded.'));
    } finally {
      if (mode === 'initial') setInitialLoading(false);
      if (mode === 'refresh') setRefreshing(false);
      if (mode === 'more') setLoadingMore(false);
    }
  };

  useEffect(() => {
    if (isFocused) {
      loadItems('initial');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFocused]);

  const handleDelete = (item: AdminTopUp) => {
    Alert.alert(
      'Delete Top-Up',
      `${item.currency} ${item.amount} top-up will be removed.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteTopUp(item.id);
              await loadItems('refresh');
            } catch (error) {
              Alert.alert(
                'Delete Failed',
                resolveErrorMessage(error, 'Top-up could not be deleted.'),
              );
            }
          },
        },
      ],
    );
  };

  const renderItem = ({ item }: ListRenderItemInfo<AdminTopUp>) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={[styles.cardTitle, { color: r('metin', K.white2) }]}>
          {item.currency} {item.amount}
        </Text>
        <Text
          style={[
            styles.cardSubtitle,
            { color: r('metinYumusak', K.textMutedDark) },
          ]}
        >
          Top-Up
        </Text>
      </View>

      <View style={styles.metricsRow}>
        <MetricChip label="Currency" value={item.currency} theme={theme} />
        <MetricChip label="Amount" value={item.amount} theme={theme} />
        <MetricChip
          label="Price"
          value={item.defaultPrice ? `${item.defaultPriceCurrency} ${item.defaultPrice}` : 'Not exposed'}
          theme={theme}
        />
      </View>

      <Text style={[styles.metaText, { color: r('soluk', K.textMutedDark) }]}>
        Google: {item.googleProductId || 'Not linked'}
      </Text>
      <Text style={[styles.metaText, { color: r('soluk', K.textMutedDark) }]}>
        Apple: {item.appleProductId || 'Not linked'}
      </Text>

      <View style={styles.actionsRow}>
        <Pressable
          onPress={() => navigation.navigate('TopUpForm', { mode: 'edit', topUpId: item.id })}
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

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <AdminHeader
        title="Top-Up Packs"
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Top-Up Packs', body: 'Currency packs that users purchase to add funds to their in-game wallet.' },
          { title: 'Store Product Link', body: 'Each top-up must be linked to a store product for payment processing.' },
          { title: 'Currency Amount', body: 'The amount field determines how much in-game currency the user receives upon purchase.' },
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
            loadItems('more');
          }
        }}
        onEndReachedThreshold={0.3}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadItems('refresh')}
            tintColor={r('vurgu', K.cyan)}
          />
        }
        ListHeaderComponent={
          <View>
            <HeroCard
              title="Top-Up Packs"
              description="Each top-up links a store product to a currency and amount."
              theme={theme}
            />
            <Button
              label="Create Top-Up"
              onPress={() => navigation.navigate('TopUpForm', { mode: 'create' })}
              style={[styles.primaryButton]}
            />
          </View>
        }
        ListEmptyComponent={
          initialLoading ? (
            <StateCard
              theme={theme}
              title="Loading top-ups"
              description="Fetching top-up packs from the backend."
              loading
            />
          ) : (
            <StateCard
              theme={theme}
              title="No top-ups"
              description={errorMessage ?? 'Create the first top-up pack to expose purchasable currency bundles.'}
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
  cardSubtitle: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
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
}));

export default TopUpsListScreen;


