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
import { styles } from './styles';
import AnvilMechanic from './components/AnvilMechanic';
import RefinementStats from './components/RefinementStats';
import { IMAGES } from '../../constants/images';
import { COLORS } from '../../theme/colors';

const RefinementScreen = () => {
  const { top } = useSafeAreaInsets();
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp<ProfileStackParamList>>();

  const [selectedItem, setSelectedItem] = useState<RefinementItem | null>(null);
  const [isItemOnAnvil, setIsItemOnAnvil] = useState(false);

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
    setIsItemOnAnvil(false); // Reset anvil state if new item chosen
  }, []);

  const handleDropOnAnvil = useCallback(() => {
    if (selectedItem) {
      setIsItemOnAnvil(true);
    }
  }, [selectedItem]);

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
            item.imageUrl ? { uri: item.imageUrl } : IMAGES.default_item_image
          }
          style={styles.inventoryImage}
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
        title={t('refinement.title', 'Refinement')}
        onPress={() => navigation.goBack()}
      />

      <View style={styles.content}>
        <View style={styles.smithCard}>
          <Image source={IMAGES.anvil} style={styles.smithImage} />
          <View style={styles.smithTextContainer}>
            <Text style={styles.title}>Onegetsu</Text>
            <Text style={styles.subtitle}>
              {t(
                'refinement.forgeDesc',
                'Select an item and drag it to the anvil.',
              )}
            </Text>
          </View>
        </View>

        {/* Inventory List */}
        <View style={styles.inventoryContainer}>
          <Text style={styles.sectionTitle}>
            {t('refinement.yourItems', 'Your Items')}
          </Text>
          {isLoadingInventory || isLoadingBlueprints ? (
            <ActivityIndicator color={COLORS.cyan} />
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
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.inventoryContent}
            />
          )}
        </View>

        {/* Anvil Area */}
        <AnvilMechanic
          selectedImage={
            !isItemOnAnvil && selectedItem
              ? selectedItem.imageUrl
                ? { uri: selectedItem.imageUrl }
                : IMAGES.default_item_image
              : null
          }
          onDropOnAnvil={handleDropOnAnvil}
          isProcessing={isRefining}
        />

        <RefinementStats
          preview={previewData ?? null}
          isLoading={isLoadingPreview || isFetchingPreview}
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
            <ActivityIndicator color="#000" />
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
