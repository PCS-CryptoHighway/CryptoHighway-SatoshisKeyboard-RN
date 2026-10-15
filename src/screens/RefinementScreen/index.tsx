import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  ActivityIndicator,
  Alert,
  Image,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { ProfileStackParamList } from '../../navigations/types';
import BackHeader from '../../components/BackHeader';
import { useUserItems } from '../../hook/inventory/inventory.hook';
import {
  useRefinementPreview,
  useRefine,
  useRefinementBlueprints,
} from '../../hook/refinement/useRefinement';
import { RefinementItem } from './types';
import { useStyles } from './styles';
import AnvilMechanic from './components/AnvilMechanic';
import RefinementStats from './components/RefinementStats';
import { IMAGES } from '../../constants/images';
import { useRenk } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';

const RefinementScreen = () => {
  const r = useRenk();
  const styles = useStyles();
  const { top } = useSafeAreaInsets();
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp<ProfileStackParamList>>();

  const [selectedItem, setSelectedItem] = useState<RefinementItem | null>(null);
  const [isItemOnAnvil, setIsItemOnAnvil] = useState(false);
  const [failedImageIds, setFailedImageIds] = useState<Record<string, boolean>>(
    {},
  );

  // Data fetching
  const { data: inventoryData, isLoading: isLoadingInventory } = useUserItems();
  const { data: blueprints, isLoading: isLoadingBlueprints } =
    useRefinementBlueprints();

  const rawInventoryItems = useMemo(
    () => inventoryData?.pages.flatMap(p => p.data) ?? [],
    [inventoryData],
  );

  const userItems: RefinementItem[] = useMemo(() => {
    return rawInventoryItems
      .filter((item: any) => !!item?.itemCode)
      .filter((item: any) => (blueprints ? !!blueprints[item.itemCode] : true))
      .map((raw: any) => ({
        id: raw.id,
        itemCode: raw.itemCode,
        name: raw.name,
        description: raw.description,
        imageUrl: raw.imageUrl,
        level: raw.level ?? 0,
        quantity: raw.quantity ?? 0,
      }));
  }, [rawInventoryItems, blueprints]);

  const hasInventoryButNoItemCode = useMemo(() => {
    if (rawInventoryItems.length === 0) return false;
    return rawInventoryItems.every((item: any) => !item?.itemCode);
  }, [rawInventoryItems]);

  // Refinement hooks
  const {
    data: previewData,
    isLoading: isLoadingPreview,
    isFetching: isFetchingPreview,
  } = useRefinementPreview(isItemOnAnvil ? selectedItem?.id ?? null : null);
  const { mutate: refine, isPending: isRefining } = useRefine();

  const handleSelectItem = useCallback((item: RefinementItem) => {
    setSelectedItem(item);
    setIsItemOnAnvil(true); // Place selected item on anvil directly
  }, []);

  const handleInventoryImageError = useCallback((id: string) => {
    setFailedImageIds(prev => {
      if (prev[id]) return prev;
      return { ...prev, [id]: true };
    });
  }, []);

  const selectedItemImageSource = useMemo(() => {
    if (!selectedItem) return null;

    if (selectedItem.imageUrl && !failedImageIds[selectedItem.id]) {
      return { uri: selectedItem.imageUrl };
    }

    return IMAGES.box;
  }, [selectedItem, failedImageIds]);

  const handleRefine = useCallback(() => {
    if (!selectedItem || !isItemOnAnvil || !previewData) return;

    refine(
      { userItemId: selectedItem.id },
      {
        onSuccess: result => {
          if (result.success) {
            Alert.alert(
              t('refinement.success', 'Success!'),
              t('refinement.successDesc', 'Item upgraded to +{{level}}', {
                level: result.newLevel,
              }),
            );
            // Can reset or keep it on anvil to upgrade again
            setIsItemOnAnvil(false);
            setSelectedItem(null);
          } else {
            Alert.alert(
              t('refinement.failed', 'Refinement Failed'),
              result.message ||
                t('refinement.failedDesc', 'Item level did not increase.'),
            );
          }
        },
        onError: (err: any) => {
          Alert.alert(
            t('error', 'Error'),
            err.message ||
              t('refinement.errorDesc', 'An error occurred during refinement.'),
          );
        },
      },
    );
  }, [selectedItem, isItemOnAnvil, previewData, refine, t]);

  const renderInventoryItem = ({ item }: { item: RefinementItem }) => {
    const isSelected = selectedItem?.id === item.id;
    return (
      <Pressable
        style={[styles.inventoryItem, isSelected && styles.inventoryItemActive]}
        onPress={() => handleSelectItem(item)}
      >
        <Image
          source={
            item.imageUrl && !failedImageIds[item.id]
              ? { uri: item.imageUrl }
              : IMAGES.box
          }
          style={styles.inventoryImage}
          onError={() => handleInventoryImageError(item.id)}
        />
        <Text style={styles.inventoryName} numberOfLines={2}>
          {item.name}
        </Text>
      </Pressable>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: top }]}>
      <BackHeader
        title={t('refinement.title', 'Quantum Reforge')}
        onPress={() => navigation.goBack()}
        paddingHorizontal={16}
      />

      <View style={styles.content}>
        {/* Inventory List */}
        <View style={styles.inventoryContainer}>
          <Text style={styles.sectionTitle}>
            {t('refinement.yourItems', 'Your Items')}
          </Text>
          {isLoadingInventory || isLoadingBlueprints ? (
            <ActivityIndicator color={r('vurgu', K.cyan)} />
          ) : userItems.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                {hasInventoryButNoItemCode
                  ? t(
                      'refinement.noItemsBackend',
                      'Inventory loaded but itemCode is missing in /users/:id/items response.',
                    )
                  : t('refinement.noItems', 'You have no items to refine.')}
              </Text>
            </View>
          ) : (
            <FlatList
              data={userItems}
              renderItem={renderInventoryItem}
              keyExtractor={item => item.id}
              style={styles.inventoryList}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.inventoryContent}
            />
          )}
        </View>

        {/* Anvil Area */}
        <AnvilMechanic
          selectedImage={
            isItemOnAnvil && selectedItem ? selectedItemImageSource : null
          }
          isProcessing={isRefining}
          onSelectedImageError={() => {
            if (selectedItem) {
              handleInventoryImageError(selectedItem.id);
            }
          }}
        />

        <RefinementStats
          preview={previewData ?? null}
          isLoading={!previewData && (isLoadingPreview || isFetchingPreview)}
          blueprint={
            selectedItem && blueprints
              ? blueprints[selectedItem.itemCode]
              : null
          }
        />

        <Pressable
          style={[
            styles.button,
            (!isItemOnAnvil || isRefining || !previewData) &&
              styles.buttonDisabled,
          ]}
          onPress={handleRefine}
          disabled={!isItemOnAnvil || isRefining || !previewData}
        >
          {isRefining ? (
            <ActivityIndicator color={r('vurguUstu', K.dark)} />
          ) : (
            <Text
              style={[
                styles.buttonText,
                (!isItemOnAnvil || !previewData) && styles.buttonTextDisabled,
              ]}
            >
              {t('refinement.refineBtn', 'Refine')}
            </Text>
          )}
        </Pressable>
      </View>
    </View>
  );
};

export default RefinementScreen;
