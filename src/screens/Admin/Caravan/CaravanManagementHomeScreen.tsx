import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import {
  getCaravanItems,
  getStoreProducts,
  getTopUps,
} from '../../../services/admin/caravanManagement/caravanManagement.service';
import {
  AdminHeader,
  ActionCard,
  HeroCard,
  MetricChip,
  resolveErrorMessage,
} from './CaravanAdminShared';
import {
  horizontalScale,
  verticalScale,
} from '../../../utils/metrics';

const CaravanManagementHomeScreen = () => {
  const { theme } = useTheme();
  const r = useRenk();
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();
  const [loading, setLoading] = useState(false);
  const [counts, setCounts] = useState({
    storeProducts: 0,
    topUps: 0,
    caravanItems: 0,
  });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isFocused) {
      return;
    }

    let active = true;

    const loadSummary = async () => {
      try {
        setLoading(true);
        setErrorMessage(null);
        const [storeProducts, topUps, caravanItems] = await Promise.all([
          getStoreProducts(),
          getTopUps({ limit: 100 }),
          getCaravanItems({ limit: 100 }),
        ]);
        if (!active) {
          return;
        }
        setCounts({
          storeProducts: storeProducts.length,
          topUps: topUps.data.length,
          caravanItems: caravanItems.data.length,
        });
      } catch (error) {
        if (!active) {
          return;
        }
        setErrorMessage(
          resolveErrorMessage(error, 'Management summary could not be loaded.'),
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadSummary();

    return () => {
      active = false;
    };
  }, [isFocused]);

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <AdminHeader
        title="Caravan Management"
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Caravan Management', body: 'Central hub for managing in-app purchases, currency top-ups and limited-time caravan items.' },
          { title: 'Store Products', body: 'Define the base IAP products (Apple/Google product IDs, pricing tiers) that top-ups and caravan items reference.' },
          { title: 'Top-Up Packs', body: 'Currency packs that users can purchase. Each pack is linked to a store product and grants a specific amount of in-game currency.' },
          { title: 'Caravan Items', body: 'Scheduled limited-time items available for purchase. Each item has a start/end date, stock limit, and price.' },
        ]}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <HeroCard
          title="Caravan Management"
          description="Manage in-app purchase products, top-up packs and caravan sale items from one admin flow."
          theme={theme}
        >
          {loading ? (
            <ActivityIndicator size="small" color={r('vurgu', K.cyan)} />
          ) : (
            <View style={styles.metricsRow}>
              <MetricChip
                label="Products"
                value={String(counts.storeProducts)}
                theme={theme}
              />
              <MetricChip
                label="Top-Ups"
                value={String(counts.topUps)}
                theme={theme}
              />
              <MetricChip
                label="Items"
                value={String(counts.caravanItems)}
                theme={theme}
              />
            </View>
          )}
          {errorMessage ? (
            <Text style={[styles.errorText, { color: r('zarar', K.error) }]}>
              {errorMessage}
            </Text>
          ) : null}
        </HeroCard>

        <ActionCard
          title="Store Products"
          description="Create and maintain the store products used by top-ups and caravan items."
          eyebrow="IAP"
          accent={r('vurgu', K.cyan)}
          theme={theme}
          onPress={() => navigation.navigate('StoreProductsList')}
        />
        <ActionCard
          title="Top-Up Packs"
          description="Manage purchasable currency packs and their linked store products."
          eyebrow="TOP-UPS"
          accent={r('amber', K.secondary)}
          theme={theme}
          onPress={() => navigation.navigate('TopUpsList')}
        />
        <ActionCard
          title="Caravan Items"
          description="Control scheduled and current caravan item sales and their catalog links."
          eyebrow="ITEMS"
          accent={r('kazanc', K.success)}
          theme={theme}
          onPress={() => navigation.navigate('CaravanItemsList')}
        />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: verticalScale(40),
    paddingHorizontal: horizontalScale(20),
  },
  errorText: {
    fontFamily: 'Inter-SemiBold',
    marginTop: verticalScale(12),
  },
  metricsRow: {
    flexDirection: 'row',
    gap: horizontalScale(10),
    flexWrap: 'wrap',
  },
});

export default CaravanManagementHomeScreen;
