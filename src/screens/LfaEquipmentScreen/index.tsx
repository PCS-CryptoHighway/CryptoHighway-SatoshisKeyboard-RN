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
  useLfaBadgeSlot,
  useSelectLfaBadgePassive,
} from '../../hook/LFA/lfa.hook';
import { ITEM_CODES } from '../../constants/items';
import { ILFAGameItem } from '../../services/inventory/inventory.types';
import { useStyles } from './styles';
import { useRenk } from '../../sk/ekran/tema';
import { useTranslation } from 'react-i18next';
import {
  esyaAdi,
  esyaAdiBul,
  goldBonusSatiri,
  goldBonusYuzdesi,
  pasifDurumu,
  pasifSatiri,
} from '../../sk/lfa/rozetPasif';
import { usePasifUykuBildirimi } from '../../sk/lfa/usePasifUykuBildirimi';
import { toAppError } from '../../utils/error';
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
  const { t } = useTranslation();
  const isComplete = badgeStatus?.setComplete ?? false;
  // KARAR 67 — seçici: sunucunun `availablePassives`ı yalnız sahip olunanlar.
  const { data: badgeSlot } = useLfaBadgeSlot(isComplete);
  const passiveMutation = useSelectLfaBadgePassive();
  const activeBadge = badgeStatus?.activeBadge ?? null;
  const goldYuzde = goldBonusYuzdesi(activeBadge);
  // KARAR 105: eşya adı sunucudan (envanter · kuşanılı · rozet yuvası; iOS `pasifEsyaAdi`); yoksa kod.
  const adKaynaklari = [inventoryData?.data, equippedData?.data, badgeSlot?.equippedItems];
  const sunucuAdi = (kod: string) => esyaAdiBul(kod, adKaynaklari);
  const aktifPasifAdi = activeBadge ? sunucuAdi(activeBadge.itemCode) : null;
  // D7: uyuyan pasif ilk görüşte bir kez toast (zil sunucudan).
  usePasifUykuBildirimi(activeBadge, aktifPasifAdi);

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
        // Başarı hissi kancada (iOS LFAViewModel: playEquip(tier:) + fire(.success)).
        { userItemId: item.id, slot: nextFreeSlot, level: item.level, itemCode: item.itemCode },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['lfa-badge'] });
            queryClient.invalidateQueries({ queryKey: ['lfa-badge-slot'] });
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
          queryClient.invalidateQueries({ queryKey: ['lfa-badge-slot'] });
        },
      });
    },
    [unequipMutation, queryClient],
  );

  const equippedCount = badgeStatus?.setItems?.filter(i => i.equipped).length ?? 0;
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
          title={t('lfa.equipment.badgeTitle')}
          onPress={() => navigation.goBack()}
        />

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color={r('kimlik', K.lfaGold)} size="large" />
            <Text style={styles.loadingText}>{t('common.loading')}</Text>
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
                  ? badgeStatus?.activeBadge?.displayName ?? t('lfa.equipment.defaultBadgeName')
                  : t('lfa.equipment.badgeTitle')}
              </Text>
              <Text style={styles.badgeSubtitle}>
                {isComplete
                  ? badgeStatus?.activeBadge?.description ?? t('lfa.equipment.setCompleteDescription')
                  : t('lfa.passive.badgeRule')}
              </Text>
              {/* D6 — pasif · seviye · durum; D2 — Ultimate ise Gold bonusu + tavan */}
              {isComplete && activeBadge && (
                <Text style={styles.passiveLine}>{pasifSatiri(activeBadge, aktifPasifAdi)}</Text>
              )}
              {isComplete && pasifDurumu(activeBadge) === 'DORMANT' && (
                <Text style={styles.passiveAsleepLine}>{t('lfa.passive.asleep.line')}</Text>
              )}
              {isComplete && goldYuzde !== null && (
                <Text style={styles.badgeMultiplier}>{goldBonusSatiri(goldYuzde)}</Text>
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
              <Text style={styles.sectionTitle}>{t('lfa.equipment.equippedItems')}</Text>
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
                          <Text style={styles.slotLevel}>
                            {t('lfa.items.level', { level: equipped.level })}
                          </Text>
                        </>
                      ) : (
                        <>
                          <Text style={styles.slotEmoji}>
                            {ITEM_ICONS[itemCode] ?? '📦'}
                          </Text>
                          <Text style={styles.slotEmpty}>{t('lfa.equipment.tapToEquip')}</Text>
                        </>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* KARAR 67 — pasif seçici (D5 · D8 · D9) */}
            {isComplete && badgeSlot && (
              <View style={styles.itemsSection}>
                <Text style={styles.sectionTitle}>{t('lfa.passive.picker.title')}</Text>
                <Text style={styles.pickerRule}>{t('lfa.passive.picker.rule')}</Text>
                {passiveMutation.isError && (
                  <Text style={styles.pickerError}>
                    {t('lfa.passive.failed')}: {t(toAppError(passiveMutation.error).key)}
                  </Text>
                )}
                {badgeSlot.availablePassives.length === 0 && !badgeSlot.selectedPassive ? (
                  <Text style={styles.itemDesc}>{t('lfa.passive.picker.empty')}</Text>
                ) : (
                  [
                    ...(badgeSlot.selectedPassive &&
                    !badgeSlot.availablePassives.includes(badgeSlot.selectedPassive)
                      ? [badgeSlot.selectedPassive]
                      : []),
                    ...badgeSlot.availablePassives,
                  ].map(code => {
                    const secili = code === badgeSlot.selectedPassive;
                    return (
                      <Pressable
                        key={code}
                        disabled={secili || passiveMutation.isPending}
                        onPress={() => passiveMutation.mutate(code)}
                        style={[styles.itemCard, secili && styles.pickerRowSelected]}
                        accessibilityRole="button"
                        accessibilityState={{ selected: secili }}
                      >
                        <Text style={styles.itemEmoji}>{ITEM_ICONS[code] ?? '📦'}</Text>
                        <View style={styles.itemInfo}>
                          <Text style={styles.itemName}>{esyaAdi(code, sunucuAdi(code))}</Text>
                          {secili && activeBadge && (
                            <Text style={styles.itemDesc}>{pasifSatiri(activeBadge, aktifPasifAdi)}</Text>
                          )}
                        </View>
                      </Pressable>
                    );
                  })
                )}
              </View>
            )}

            {/* Item List */}
            <View style={styles.itemsSection}>
              <Text style={styles.sectionTitle}>{t('lfa.equipment.setItems')}</Text>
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
                        {owned?.description ?? t('lfa.equipment.notOwnedDescription')}
                      </Text>
                    </View>
                    {!owned ? (
                      <Text style={styles.notOwnedText}>{t('lfa.equipment.none')}</Text>
                    ) : isEquipped ? (
                      <Pressable
                        onPress={() =>
                          equipped.equippedSlot !== null &&
                          handleUnequip(equipped.equippedSlot)
                        }
                        style={[styles.actionBtn, styles.unequipBtn]}
                      >
                        <Text style={[styles.actionBtnText, styles.unequipBtnText]}>
                          {t('lfa.screen.unequip')}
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
                          {t('lfa.screen.equip')}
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
