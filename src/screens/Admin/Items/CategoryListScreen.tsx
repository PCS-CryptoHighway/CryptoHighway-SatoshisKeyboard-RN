import React, { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  ListRenderItemInfo,
  Pressable,
  RefreshControl,
  Text,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Button from '../../../components/Button';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { ekranStili, useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import {
  deleteCategory,
  getCategories,
} from '../../../services/admin/catalogManagement/catalogManagement.service';
import { AdminCategory } from '../../../services/admin/catalogManagement/catalogManagement.types';
import { ItemManagementStackParamList } from '../../../navigations/types';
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
import { useFocusEffect } from '@react-navigation/native';

type Props = NativeStackScreenProps<ItemManagementStackParamList, 'CategoryList'>;

const CategoryListScreen = ({ navigation }: Props) => {
  const { theme } = useTheme();
  const r = useRenk();
  const styles = useStyles();
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadCategories = async (mode: 'initial' | 'refresh') => {
    try {
      if (mode === 'initial') setLoading(true);
      if (mode === 'refresh') setRefreshing(true);
      const response = await getCategories();
      setCategories(response);
      setErrorMessage(null);
    } catch (error) {
      setCategories([]);
      setErrorMessage(resolveErrorMessage(error, 'Categories could not be loaded.'));
    } finally {
      if (mode === 'initial') setLoading(false);
      if (mode === 'refresh') setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadCategories('initial');
    }, []),
  );

  const handleDelete = (category: AdminCategory) => {
    Alert.alert('Delete Category', `${category.name} will be removed from the category list.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteCategory(category.id);
            await loadCategories('refresh');
          } catch (error) {
            Alert.alert(
              'Delete Failed',
              resolveErrorMessage(error, 'Category could not be deleted.'),
            );
          }
        },
      },
    ]);
  };

  const renderItem = ({ item }: ListRenderItemInfo<AdminCategory>) => (
    <View style={styles.card}>
      <Text style={[styles.cardTitle, { color: r('metin', K.white2) }]}>{item.name}</Text>
      <View style={styles.metricsRow}>
        <MetricChip
          label="Updated"
          value={item.updatedAt ? formatAdminDateTime(item.updatedAt) : 'Not available'}
          theme={theme}
        />
      </View>
      <View style={styles.actionsRow}>
        <Pressable
          onPress={() => navigation.navigate('CategoryForm', { mode: 'edit', categoryId: item.id })}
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

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <AdminHeader
        title="Category Management"
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Categories', body: 'Item categories help organize the catalog into logical groups.' },
          { title: 'Usage', body: 'Categories are assigned to items to enable filtered browsing in the app.' },
        ]}
      />
      <FlatList
        data={categories}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl
            tintColor={r('vurgu', K.cyan)}
            refreshing={refreshing}
            onRefresh={() => loadCategories('refresh')}
          />
        }
        ListHeaderComponent={
          <View style={styles.content}>
            <HeroCard
              title="Category records"
              description="Manage category names used by item assignments and filtering."
              theme={theme}
            >
              <View style={styles.heroMetrics}>
                <MetricChip label="Total" value={String(categories.length)} theme={theme} />
              </View>
            </HeroCard>
            <Button
              label="Create Category"
              onPress={() => navigation.navigate('CategoryForm', { mode: 'create' })}
              style={[styles.primaryButton]}
            />
            {loading ? (
              <StateCard
                theme={theme}
                title="Loading categories"
                description="Category records are being fetched from the backend."
                loading
              />
            ) : null}
            {!loading && errorMessage ? (
              <StateCard
                theme={theme}
                title="Category list unavailable"
                description={errorMessage}
              />
            ) : null}
            {!loading && !errorMessage && categories.length === 0 ? (
              <StateCard
                theme={theme}
                title="No categories yet"
                description="Create the first category to support cleaner item assignments."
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
  cardTitle: {
    fontSize: moderateScale(18),
    fontFamily: 'Inter-Bold',
  },
  metricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: horizontalScale(10),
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
  footerSpacing: { height: verticalScale(24) },
}));

export default CategoryListScreen;
