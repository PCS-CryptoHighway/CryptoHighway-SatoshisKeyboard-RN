import React, { useMemo, useCallback } from 'react';
import { View, Text, ScrollView, Pressable, Image, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import { verticalScale } from '../../utils/metrics';
import BackHeader from '../../components/BackHeader';
import { useAuthStore } from '../../store/authStore';
import {
  useBadgeStatus,
  useLFAGameItems,
  useEquipItem,
  useUnequipItem,
  useEquippedLFAItems,
} from '../../hook/LFA/lfa.hook';
import { ITEM_CODES } from '../../constants/items';
import { ILFAGameItem } from '../../services/inventory/inventory.types';
import { useStyles } from './styles';
import { useRenk } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';

// Badge set requires these 3 items
const BADGE_SET_ITEMS = [
  ITEM_CODES.FIRE,            // ITM_104
  ITEM_CODES.CPS_MASTER,      // ITM_106
  ITEM_CODES.MUGETSU_MASTER,  // ITM_107
];

const ITEM_ICONS: Record<string, string> = {
  [ITEM_CODES.FIRE]: '🔥',
  [ITEM_CODES.ULTIMATE_MASTER]: '👑',
  [ITEM_CODES.CPS_MASTER]: '⚡',
  [ITEM_CODES.MUGETSU_MASTER]: '🌙',
};

const LfaEquipmentScreen = () => {
  const r = useRenk();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const uid = useAuthStore(state => state.user?.uid);
  const queryClient = useQueryClient();

  const { data: badgeStatus, isLoading: badgeLoading } = useBadgeStatus();
  const { data: inventoryData, isLoading: itemsLoading } = useLFAGameItems();
  const { data: equippedData } = useEquippedLFAItems(true);
  const equipMutation = useEquipItem();
  const unequipMutation = useUnequipItem();

  // Owned items by code
  const ownedByCode = useMemo<Record<string, ILFAGameItem>>(() => {
    const map: Record<string, ILFAGameItem> = {};
    inventoryData?.data?.forEach(item => {
      map[item.itemCode] = item;
    });
    return map;
  }, [inventoryData]);

  // Equipped items by code
  const equippedByCode = useMemo<Record<string, ILFAGameItem>>(() => {
    const map: Record<string, ILFAGameItem> = {};
    equippedData?.data?.forEach(item => {
      if (item.equippedSlot !== null) {
        map[item.itemCode] = item;
      }
    });
    return map;
  }, [equippedData]);

  // Find next free slot
  const nextFreeSlot = useMemo(() => {
    const usedSlots = new Set<number>();
    equippedData?.data?.forEach(item => {
      if (item.equippedSlot !== null) {
        usedSlots.add(item.equippedSlot);
      }
    });
    for (let i = 0; i < 3; i++) {
      if (!usedSlots.has(i)) return i;
    }
    return -1;
  }, [equippedData]);

  const handleEquip = useCallback(
    (item: ILFAGameItem) => {
      if (nextFreeSlot === -1) return;
      equipMutation.mutate(
        { userItemId: item.id, slot: nextFreeSlot },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['lfa-badge'] });
          },
        },
      );
    },
    [equipMutation, nextFreeSlot, queryClient],
  );

  const handleUnequip = useCallback(
    (slot: number) => {
      unequipMutation.mutate(slot, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['lfa-badge'] });
        },
      });
    },
    [unequipMutation, queryClient],
  );

  const equippedCount = badgeStatus?.setItems?.filter(i => i.equipped).length ?? 0;
  const isComplete = badgeStatus?.setComplete ?? false;
  const isLoading = badgeLoading || itemsLoading;

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + verticalScale(8),
            paddingBottom: insets.bottom + verticalScale(40),
          },
        ]}
      >
        <BackHeader
          title="LFA Badge"
          onPress={() => navigation.goBack()}
        />

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color={r('kimlik', K.lfaGold)} size="large" />
            <Text style={styles.loadingText}>Yükleniyor...</Text>
          </View>
        ) : (
          <>
            {/* Badge Hero */}
            <View style={styles.badgeHero}>
              <View
                style={[
                  styles.badgeCircle,
                  isComplete ? styles.badgeCircleActive : styles.badgeCircleLocked,
                ]}
              >
                <Text style={styles.badgeEmoji}>
                  {isComplete ? '👑' : '🔒'}
                </Text>
              </View>
              <Text style={styles.badgeTitle}>
                {isComplete
                  ? badgeStatus?.activeBadge?.displayName ?? 'Ultimate Master Paragon'
                  : 'LFA Badge'}
              </Text>
              <Text style={styles.badgeSubtitle}>
                {isComplete
                  ? badgeStatus?.activeBadge?.description ?? 'Set tamamlandı! Pasif etki aktif.'
                  : '3 setten oluşan itemleri equip ederek badge aç.'}
              </Text>
              {isComplete && badgeStatus?.activeBadge?.passives && (
                <Text style={styles.badgeMultiplier}>
                  ×{badgeStatus.activeBadge.passives.usdMultiplier} USD Multiplier
                </Text>
              )}
              {/* Progress dots */}
              <View style={styles.progressRow}>
                {[0, 1, 2].map(i => (
                  <View
                    key={i}
                    style={[
                      styles.progressDot,
                      i < equippedCount
                        ? styles.progressDotFilled
                        : styles.progressDotEmpty,
                    ]}
                  />
                ))}
                <Text style={styles.progressText}>
                  {equippedCount}/3
                </Text>
              </View>
            </View>

            {/* Equipped Slots */}
            <View style={styles.slotsSection}>
              <Text style={styles.sectionTitle}>Equipped Items</Text>
              <View style={styles.slotsRow}>
                {BADGE_SET_ITEMS.map((itemCode, index) => {
                  const equipped = equippedByCode[itemCode];
                  return (
                    <Pressable
                      key={itemCode}
                      onPress={() =>
                        equipped?.equippedSlot !== null &&
                        equipped?.equippedSlot !== undefined &&
                        handleUnequip(equipped.equippedSlot)
                      }
                      style={[
                        styles.slotCard,
                        equipped ? styles.slotCardEquipped : styles.slotCardEmpty,
                      ]}
                    >
                      {equipped ? (
                        <>
                          {equipped.imageUrl ? (
                            <Image
                              source={{ uri: equipped.imageUrl }}
                              style={styles.slotImage}
                            />
                          ) : (
                            <Text style={styles.slotEmoji}>
                              {ITEM_ICONS[itemCode] ?? '📦'}
                            </Text>
                          )}
                          <Text style={styles.slotName} numberOfLines={1}>
                            {equipped.name}
                          </Text>
                          <Text style={styles.slotLevel}>Lv.{equipped.level}</Text>
                        </>
                      ) : (
                        <>
                          <Text style={styles.slotEmoji}>
                            {ITEM_ICONS[itemCode] ?? '📦'}
                          </Text>
                          <Text style={styles.slotEmpty}>Tap to equip</Text>
                        </>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Item List */}
            <View style={styles.itemsSection}>
              <Text style={styles.sectionTitle}>Set Items</Text>
              {BADGE_SET_ITEMS.map(itemCode => {
                const owned = ownedByCode[itemCode];
                const equipped = equippedByCode[itemCode];
                const isEquipped = !!equipped;

                return (
                  <View key={itemCode} style={styles.itemCard}>
                    {owned?.imageUrl ? (
                      <Image
                        source={{ uri: owned.imageUrl }}
                        style={styles.itemImage}
                      />
                    ) : (
                      <Text style={styles.itemEmoji}>
                        {ITEM_ICONS[itemCode] ?? '📦'}
                      </Text>
                    )}
                    <View style={styles.itemInfo}>
                      <Text style={styles.itemName}>
                        {owned?.name ?? itemCode}
                      </Text>
                      <Text style={styles.itemDesc}>
                        {owned?.description ?? 'Bu iteme sahip değilsin.'}
                      </Text>
                    </View>
                    {!owned ? (
                      <Text style={styles.notOwnedText}>Yok</Text>
                    ) : isEquipped ? (
                      <Pressable
                        onPress={() =>
                          equipped.equippedSlot !== null &&
                          handleUnequip(equipped.equippedSlot)
                        }
                        style={[styles.actionBtn, styles.unequipBtn]}
                      >
                        <Text style={[styles.actionBtnText, styles.unequipBtnText]}>
                          Çıkar
                        </Text>
                      </Pressable>
                    ) : (
                      <Pressable
                        onPress={() => handleEquip(owned)}
                        disabled={nextFreeSlot === -1}
                        style={[
                          styles.actionBtn,
                          styles.equipBtn,
                          nextFreeSlot === -1 && { opacity: 0.4 },
                        ]}
                      >
                        <Text style={[styles.actionBtnText, styles.equipBtnText]}>
                          Equip
                        </Text>
                      </Pressable>
                    )}
                  </View>
                );
              })}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
};

export default LfaEquipmentScreen;
