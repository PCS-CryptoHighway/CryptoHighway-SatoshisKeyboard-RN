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
  deleteStoreProduct,
  getStoreProducts,
} from '../../../services/admin/caravanManagement/caravanManagement.service';
import { AdminStoreProduct } from '../../../services/admin/caravanManagement/caravanManagement.types';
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

const StoreProductsListScreen = () => {
  const { theme } = useTheme();
  const r = useRenk();
  const styles = useStyles();
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();
  const [items, setItems] = useState<AdminStoreProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadItems = async () => {
    try {
      setLoading(true);
      setErrorMessage(null);
      const response = await getStoreProducts();
      setItems(response);
    } catch (error) {
      setErrorMessage(
        resolveErrorMessage(error, 'Store products could not be loaded.'),
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isFocused) {
      loadItems();
    }
  }, [isFocused]);

  const handleDelete = (item: AdminStoreProduct) => {
    Alert.alert(
      'Delete Store Product',
      `${item.managementName ?? item.internalId ?? item.id} will be removed. If this product is linked to top-ups or caravan items, backend foreign key rules may block the delete.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteStoreProduct(item.id);
              await loadItems();
            } catch (error) {
              Alert.alert(
                'Delete Failed',
                resolveErrorMessage(error, 'Store product could not be deleted.'),
              );
            }
          },
        },
      ],
    );
  };

  const renderItem = ({ item }: ListRenderItemInfo<AdminStoreProduct>) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={[styles.cardTitle, { color: r('metin', K.white2) }]}>
          {item.managementName || item.internalId || 'Unnamed Product'}
        </Text>
        <View
          style={[
            styles.badge,
            {
              backgroundColor:
                item.status === 'ACTIVE'
                  ? r('vurgu', K.primaryDark, 0.2)
                  : r('girdi', K.white10),
            },
          ]}
        >
          <Text
            style={[
              styles.badgeText,
              {
                color:
                  item.status === 'ACTIVE'
                    ? r('vurgu', K.cyan)
                    : r('soluk', K.textMutedDark),
              },
            ]}
          >
            {item.status}
          </Text>
        </View>
      </View>

      <View style={styles.metricsRow}>
        <MetricChip label="Type" value={item.productType} theme={theme} />
        <MetricChip label="Tier" value={item.priceTier} theme={theme} />
        <MetricChip
          label="Default Price"
          value={`${item.defaultPriceCurrency} ${item.defaultPrice}`}
          theme={theme}
        />
      </View>

      <Text style={[styles.metaText, { color: r('soluk', K.textMutedDark) }]}>
        Internal ID: {item.internalId || 'Not set'}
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
            navigation.navigate('StoreProductForm', {
              mode: 'edit',
              storeProductId: item.id,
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

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <AdminHeader
        title="Store Products"
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Store Products', body: 'These are the base in-app purchase products registered with Apple App Store and Google Play Store.' },
          { title: 'Product IDs', body: 'Each product has unique Apple and Google product IDs that must match your store console configuration.' },
          { title: 'Linking', body: 'Store products are referenced by top-up packs and caravan items. Deleting a product may break linked items.' },
        ]}
      />

      <FlatList
        data={items}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={loadItems}
            tintColor={r('vurgu', K.cyan)}
          />
        }
        ListHeaderComponent={
          <View>
            <HeroCard
              title="Store Products"
              description="This list controls the product definitions used by caravan top-ups and item sales."
              theme={theme}
            />
            <Button
              label="Create Store Product"
              onPress={() =>
                navigation.navigate('StoreProductForm', { mode: 'create' })
              }
              style={[styles.primaryButton]}
            />
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <StateCard
              theme={theme}
              title="Loading store products"
              description="Fetching product definitions from the backend."
              loading
            />
          ) : (
            <StateCard
              theme={theme}
              title="No store products"
              description={
                errorMessage ??
                'Create the first store product to start linking top-ups and caravan items.'
              }
            />
          )
        }
        ListFooterComponent={
          loading && items.length > 0 ? (
            <ActivityIndicator size="small" color={r('vurgu', K.cyan)} />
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
  badge: {
    borderRadius: 999,
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(8),
  },
  badgeText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(10),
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
  cardTitle: {
    flex: 1,
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(18),
    paddingRight: horizontalScale(10),
  },
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: verticalScale(40),
    paddingHorizontal: horizontalScale(20),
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
    marginTop: verticalScale(16),
    marginBottom: verticalScale(18),
  },
}));

export default StoreProductsListScreen;
