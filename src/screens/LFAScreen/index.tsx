import React, { useMemo, useCallback, useState, useEffect } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { COLORS } from '../../theme/colors';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import BackHeader from '../../components/BackHeader';
import LFA from '../../components/LFA/LFA';
import MRBox from '../../components/LFA/MRBox';
import { SlashFXContainer } from '../../components/LFA/SlashFX';
import { useLFAStore } from '../../store/LFA/LFAStore';
import {
  useEquippedLFAItems,
  useLFAGameItems,
  useEquipItem,
  useUnequipItem,
} from '../../hook/LFA/lfa.hook';
import { useAutoClaimOnLeave } from '../../hook/LFA/useAutoClaimOnLeave';
import {
  LFA_ITEMS,
  LFAItemDefinition,
  calcLFAItemStats,
  ITEM_CODES,
} from '../../constants/items';
import { ILFAGameItem } from '../../services/inventory/inventory.types';
import { styles } from './styles';

const SLOT_COUNT = 3;

// ── Item icons (emoji fallback) ──────────────────────────────
const ITEM_ICONS: Record<string, string> = {
  [ITEM_CODES.FIRE]: '🔥',
  [ITEM_CODES.ULTIMATE_MASTER]: '👑',
  [ITEM_CODES.CPS_MASTER]: '⚡',
  [ITEM_CODES.MUGETSU_MASTER]: '🌙',
};

// ── Stat formatter ───────────────────────────────────────────
const formatStatValue = (itemCode: string, level: number): string => {
  const stats = calcLFAItemStats(itemCode, level);
  if (!stats) return '—';

  switch (itemCode) {
    case ITEM_CODES.FIRE:
      return `+${stats.cpsPerTrigger} CPS / ${stats.triggerEveryNClicks} tap`;
    case ITEM_CODES.ULTIMATE_MASTER:
      return `${stats.usdMultiplier}× USD`;
    case ITEM_CODES.CPS_MASTER:
      return `Max ${stats.cpsMaxLimit} CPC`;
    case ITEM_CODES.MUGETSU_MASTER:
      return `${stats.mugetsuMultiplier}× Tap`;
    default:
      return '—';
  }
};

// ── CPS-based gradient colors ────────────────────────────────
const getCpsGradient = (cpsVal: number): string[] => {
  if (cpsVal >= 8) return ['#FFFFFF', '#F1F5F9', '#E2E8F0']; // White
  if (cpsVal === 7) return ['#16A34A', '#10B981', '#0D9488']; // Green
  if (cpsVal === 6) return ['#DC2626', '#EF4444', '#EC4899']; // Red
  if (cpsVal === 5) return ['#EAB308', '#FACC15', '#F59E0B']; // Yellow
  if (cpsVal === 4) return ['#F97316', '#FB923C', '#D97706']; // Orange
  return ['#000000', '#1F2937', '#000000']; // Black (< 4)
};

// ── Pixel Corner ─────────────────────────────────────────────
const PixelCorner = ({ position }: { position: 'tl' | 'tr' | 'bl' | 'br' }) => {
  const isTop = position === 'tl' || position === 'tr';
  const isLeft = position === 'tl' || position === 'bl';
  return (
    <View style={{ position: 'absolute', ...(isTop ? { top: 0 } : { bottom: 0 }), ...(isLeft ? { left: 0 } : { right: 0 }) }}>
      <View style={{ position: 'absolute', width: 8, height: 8, backgroundColor: 'rgba(255,255,255,0.4)', ...(isTop ? { top: isLeft ? 8 : 8 } : { bottom: isLeft ? 8 : 8 }), ...(isLeft ? { left: 0 } : { right: 0 }) }} />
      <View style={{ position: 'absolute', width: 8, height: 8, backgroundColor: 'rgba(255,255,255,0.4)', ...(isTop ? { top: 0 } : { bottom: 0 }), ...(isLeft ? { left: 8 } : { right: 8 }) }} />
    </View>
  );
};

const LFAScreen = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { t } = useTranslation();

  const combo = useLFAStore(state => state.combo);
  const cps = useLFAStore(state => state.cps);
  const cpc = useLFAStore(state => state.cpc);
  const clickCount = useLFAStore(state => state.clickCount);
  const lastInteractionTime = useLFAStore(state => state.lastInteractionTime);
  const lastWindowTime = useLFAStore(state => state.lastWindowTime);
  const equippedItems = useLFAStore(state => state.equippedItems);
  const isOnegetsuActive = useLFAStore(state => state.isOnegetsuActive);

  useAutoClaimOnLeave({
    getCombo: () => useLFAStore.getState().combo,
  });

  // ── Ghost UI ───────────────────────────────────────────
  const ghostOpacity = useSharedValue(1);
  useEffect(() => {
    ghostOpacity.value = withTiming(isOnegetsuActive ? 0 : 1, { duration: 500 });
  }, [isOnegetsuActive, ghostOpacity]);
  const ghostStyle = useAnimatedStyle(() => ({
    opacity: ghostOpacity.value,
  }));

  // ── Live countdown timers (1s refresh) ───────────────────
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const idleSecondsLeft = Math.max(
    0,
    Math.ceil((100_000 - (now - lastInteractionTime)) / 1000),
  );
  const cpcRefreshSecondsLeft = Math.max(
    0,
    Math.ceil((10_000 - (now - lastWindowTime)) / 1000),
  );
  const hasFireEquipped = equippedItems[ITEM_CODES.FIRE] !== undefined;
  const fireNClicks = 10; // triggerEveryNClicks sabit
  const clicksUntilFire = hasFireEquipped
    ? fireNClicks - (clickCount % fireNClicks)
    : null;

  const { data: equippedData } = useEquippedLFAItems(true);
  const { data: inventoryData } = useLFAGameItems();

  const equipMutation = useEquipItem();
  const unequipMutation = useUnequipItem();

  // Build lookup: itemCode → equipped item
  const equippedByCode = useMemo<Record<string, ILFAGameItem>>(() => {
    const map: Record<string, ILFAGameItem> = {};
    equippedData?.data?.forEach(item => {
      if (item.equippedSlot !== null) {
        map[item.itemCode] = item;
      }
    });
    return map;
  }, [equippedData]);

  // Build lookup: itemCode → owned user item (ILFAGameItem)
  const ownedByCode = useMemo<Record<string, ILFAGameItem>>(() => {
    const map: Record<string, ILFAGameItem> = {};
    inventoryData?.data?.forEach(item => {
      map[item.itemCode] = item;
    });
    return map;
  }, [inventoryData]);

  // Slot array
  const slots = useMemo<Array<ILFAGameItem | null>>(() => {
    const arr: Array<ILFAGameItem | null> = Array(SLOT_COUNT).fill(null);
    equippedData?.data?.forEach(item => {
      if (item.equippedSlot !== null && item.equippedSlot < SLOT_COUNT) {
        arr[item.equippedSlot] = item;
      }
    });
    return arr;
  }, [equippedData]);

  // Find next free slot
  const nextFreeSlot = useMemo(() => slots.findIndex(s => s === null), [slots]);

  const handleEquip = useCallback(
    (userItemId: string) => {
      if (nextFreeSlot === -1) return;
      equipMutation.mutate({ userItemId, slot: nextFreeSlot });
    },
    [equipMutation, nextFreeSlot],
  );

  const handleUnequip = useCallback(
    (slot: number) => {
      unequipMutation.mutate(slot);
    },
    [unequipMutation],
  );

  const C = theme.colors;

  return (
    <View style={[styles.container, { backgroundColor: COLORS.lfaBg }]}>
      <Animated.View style={[{ flex: 1 }, ghostStyle]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.contentContainer,
          {
            paddingTop: verticalScale(4),
            paddingBottom: insets.bottom + verticalScale(200),
          },
        ]}
      >
        {/* ── MR Box ───────────────────────────────────── */}
        <MRBox />

        {/* ── Stats Card ─────────────────────────────────── */}
        <LinearGradient
          colors={getCpsGradient(cps)}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.statsCard,
            {
              borderColor: C.onBackground + '12',
            },
          ]}
        >
          {/* 16-bit Pixel Corners */}
          <PixelCorner position="tl" />
          <PixelCorner position="tr" />
          <PixelCorner position="bl" />
          <PixelCorner position="br" />

          {/* Idle countdown banner */}
          <View style={styles.idleRow}>
            <Text style={[styles.idleLabel, { color: C.text.muted2 }]}>
              ⏱ {t('lfa.screen.idleReset')}
            </Text>
            <Text
              style={[
                styles.idleValue,
                idleSecondsLeft <= 10
                  ? styles.idleValueDanger
                  : { color: C.text.muted },
              ]}
            >
              {idleSecondsLeft}s
            </Text>
          </View>

          <View style={styles.statsRow}>
            {/* Combo */}
            <View style={[styles.statBox, styles.statBoxCombo]}>
              <Text style={[styles.statBoxLabel, styles.statBoxComboLabel]}>
                {t('lfa.screen.combo')}
              </Text>
              <Text style={[styles.statBoxValue, styles.statBoxComboValue]}>
                {Math.floor(combo).toLocaleString()}
              </Text>
            </View>

            {/* CPS */}
            <View style={[styles.statBox, styles.statBoxCps]}>
              <Text style={[styles.statBoxLabel, styles.statBoxCpsLabel]}>
                {t('lfa.screen.cps')}
              </Text>
              <Text style={[styles.statBoxValue, styles.statBoxCpsValue]}>
                {cps.toFixed(1)}
              </Text>
              {clicksUntilFire !== null ? (
                <Text style={[styles.statBoxSub, styles.statBoxCpsHot]}>
                  🔥 {clicksUntilFire} {t('lfa.screen.tap')}
                </Text>
              ) : (
                <Text style={[styles.statBoxSub, { color: C.text.muted }]}>
                  {t('lfa.screen.autoPerSec')}
                </Text>
              )}
            </View>

            {/* CPC */}
            <View style={[styles.statBox, styles.statBoxCpc]}>
              <Text style={[styles.statBoxLabel, styles.statBoxCpcLabel]}>
                {t('lfa.screen.cpc')}
              </Text>
              <Text style={[styles.statBoxValue, styles.statBoxCpcValue]}>
                {cpc.toFixed(1)}
              </Text>
              <Text style={[styles.statBoxSub, { color: C.text.muted }]}>
                ↻ {cpcRefreshSecondsLeft}s
              </Text>
            </View>
          </View>
        </LinearGradient>

        {/* ── Slots ──────────────────────────────────────── */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: C.onBackground }]}>
            {t('lfa.screen.itemSlots')}
          </Text>
          <View style={[styles.sectionBadge, styles.sectionBadgePurple]}>
            <Text
              style={[styles.sectionBadgeText, styles.sectionBadgePurpleText]}
            >
              {slots.filter(Boolean).length} / {SLOT_COUNT}
            </Text>
          </View>
        </View>

        <View style={styles.slotsRow}>
          {slots.map((slotItem, index) => {
            const def = slotItem
              ? LFA_ITEMS.find(d => d.itemCode === slotItem.itemCode)
              : null;
            const color = def?.themeColor ?? '#4B5563';

            return (
              <Pressable
                key={`slot-${index}`}
                onPress={() => slotItem && handleUnequip(index)}
                style={[
                  styles.slotCard,
                  {
                    borderColor: slotItem
                      ? color + '60'
                      : C.onBackground + '18',
                    backgroundColor: slotItem ? color + '12' : C.surfaceVariant,
                  },
                ]}
              >
                <View style={[styles.slotGlow, { backgroundColor: color }]} />
                <Text style={[styles.slotLabel, { color: C.text.muted2 }]}>
                  {t('lfa.screen.slot')} {index + 1}
                </Text>
                {slotItem ? (
                  <>
                    <Text style={styles.itemIconText}>
                      {ITEM_ICONS[slotItem.itemCode] ?? '📦'}
                    </Text>
                    <Text
                      style={[styles.slotItemName, { color }]}
                      numberOfLines={1}
                    >
                      {def?.name ?? slotItem.name}
                    </Text>
                  </>
                ) : (
                  <Text style={[styles.slotEmpty, { color: C.text.muted }]}>
                    {t('lfa.screen.empty')}
                  </Text>
                )}
              </Pressable>
            );
          })}
        </View>

        {/* ── Item List ──────────────────────────────────── */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: C.onBackground }]}>
            LFA Items
          </Text>
        </View>

        {LFA_ITEMS.map((def: LFAItemDefinition) => {
          const owned = ownedByCode[def.itemCode];
          const equipped = equippedByCode[def.itemCode];
          const level = equipped?.level ?? owned?.level ?? 0;
          const isEquipped = !!equipped;
          const isOwned = !!owned;

          if (!isOwned) {
            return (
              <View
                key={def.itemCode}
                style={[
                  styles.notOwnedCard,
                  {
                    borderColor: def.themeColor + '30',
                    backgroundColor: C.surfaceVariant,
                  },
                ]}
              >
                <View
                  style={[
                    styles.notOwnedIcon,
                    { backgroundColor: def.themeColor + '18' },
                  ]}
                >
                  <Text style={styles.itemIconText}>
                    {ITEM_ICONS[def.itemCode] ?? '📦'}
                  </Text>
                </View>
                <View style={styles.notOwnedInfo}>
                  <Text style={[styles.notOwnedName, { color: C.text.muted }]}>
                    {def.name}
                  </Text>
                  <Text style={[styles.notOwnedDesc, { color: C.text.muted2 }]}>
                    {def.description}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.notOwnedTag,
                    {
                      color: C.text.muted2,
                      borderColor: C.onBackground + '20',
                    },
                  ]}
                >
                  {t('lfa.screen.notOwned')}
                </Text>
              </View>
            );
          }

          return (
            <View
              key={def.itemCode}
              style={[
                styles.itemCard,
                {
                  borderColor: isEquipped
                    ? def.themeColor + '50'
                    : C.onBackground + '14',
                  backgroundColor: COLORS.white10,
                },
              ]}
            >
              {/* Left color bar */}
              <View
                style={[
                  styles.itemColorBar,
                  {
                    backgroundColor: isEquipped
                      ? def.themeColor
                      : 'transparent',
                  },
                ]}
              />

              <View style={styles.itemCardInner}>
                {/* Icon */}
                <View
                  style={[
                    styles.itemIcon,
                    { backgroundColor: def.themeColor + '20' },
                  ]}
                >
                  <Text style={styles.itemIconText}>
                    {ITEM_ICONS[def.itemCode] ?? '📦'}
                  </Text>
                </View>

                {/* Info */}
                <View style={styles.itemInfo}>
                  <Text style={[styles.itemName, { color: C.onBackground }]}>
                    {def.name}
                  </Text>
                  <Text
                    style={[styles.itemDescription, { color: C.text.muted }]}
                    numberOfLines={2}
                  >
                    {def.description}
                  </Text>

                  {/* Stat row */}
                  <View style={styles.itemStatRow}>
                    <Text
                      style={[styles.itemStatLabel, { color: C.text.muted2 }]}
                    >
                      {def.statLabel}:
                    </Text>
                    <Text
                      style={[styles.itemStatValue, { color: def.themeColor }]}
                    >
                      {formatStatValue(def.itemCode, level)}
                    </Text>
                  </View>
                </View>

                {/* Actions */}
                <View style={styles.itemActions}>
                  {/* Level badge */}
                  <View
                    style={[
                      styles.levelBadge,
                      { backgroundColor: def.themeColor + '20' },
                    ]}
                  >
                    <Text
                      style={[styles.levelBadgeText, { color: def.themeColor }]}
                    >
                      Lv.{level}
                    </Text>
                  </View>

                  {isEquipped ? (
                    <Pressable
                      onPress={() =>
                        equipped.equippedSlot !== null &&
                        handleUnequip(equipped.equippedSlot)
                      }
                      style={[
                        styles.equipButton,
                        {
                          backgroundColor: def.themeColor + '18',
                          borderColor: def.themeColor + '60',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.equipButtonText,
                          { color: def.themeColor },
                        ]}
                      >
                        {t('lfa.screen.unequip')}
                      </Text>
                    </Pressable>
                  ) : (
                    <Pressable
                      onPress={() => owned && handleEquip(owned.id)}
                      disabled={nextFreeSlot === -1}
                      style={[
                        styles.equipButton,
                        {
                          backgroundColor:
                            nextFreeSlot === -1
                              ? C.surfaceVariant
                              : def.themeColor + '22',
                          borderColor:
                            nextFreeSlot === -1
                              ? C.onBackground + '20'
                              : def.themeColor + '80',
                          opacity: nextFreeSlot === -1 ? 0.5 : 1,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.equipButtonText,
                          {
                            color:
                              nextFreeSlot === -1
                                ? C.text.muted
                                : def.themeColor,
                          },
                        ]}
                      >
                        {nextFreeSlot === -1
                          ? t('lfa.screen.full')
                          : t('lfa.screen.equip')}
                      </Text>
                    </Pressable>
                  )}
                </View>
              </View>
            </View>
          );
        })}

        {/* ── Info Section ─────────────────────────────── */}
        <View style={styles.infoDivider} />
        <Text style={styles.infoTitle}>📖 LFA Classic — Nasıl Oynanır?</Text>

        <View style={styles.infoCard}>
          <Text style={styles.infoCardTitle}>🎯 Amaç</Text>
          <Text style={styles.infoCardText}>
            LFA Classic, item slotları ve CPS/CPC mekaniğiyle güçlenen bir idle clicker oyunudur. Combo biriktir, itemlerini equip et, istatistiklerini izle ve ⚡ claim ile USD kazan.
          </Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoCardTitle}>📊 Stats Card — COMBO / CPS / CPC</Text>
          <Text style={styles.infoCardText}>
            COMBO: Toplam biriken puanın. Her tıklamada CPC kadar artar, CPS varsa otomatik olarak da artar.{'\n\n'}
            CPS (Combo Per Second): Fire item equip edilince aktif olur. Her N tıklamada (örn. 10) CPS değerin artar ve her saniye otomatik combo eklenir.{'\n\n'}
            CPC (Combo Per Click): Varsayılan 1'dir. CPS Master equip edilince 10 saniyelik pencerede tıklama hızına göre dinamik hesaplanır (max limitle).
          </Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoCardTitle}>🎒 Item Slotları (3 Slot)</Text>
          <Text style={styles.infoCardText}>
            Üst kısımda 3 slot mevcut. Backend'den sahip olduğun itemleri equip edebilirsin. Bir slottaki iteme tıklayarak unequip yapabilirsin.
          </Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoCardTitle}>🔥 Fire (ITM_104)</Text>
          <Text style={styles.infoCardText}>
            Her N tıklamada (level'a bağlı) CPS'ini artırır. Level arttıkça daha sık tetiklenir ve daha fazla CPS ekler. Otomatik combo biriktirmenin temeli.
          </Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoCardTitle}>👑 Ultimate Master (ITM_105)</Text>
          <Text style={styles.infoCardText}>
            Claim (⚡) sırasında USD çarpanı uygular. Örneğin 2× = biriken combo normalde 100 USD edecekse 200 USD olur. Claim anında büyük fark yaratır.
          </Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoCardTitle}>⚡ CPS Master (ITM_106)</Text>
          <Text style={styles.infoCardText}>
            Combo Per Click üst limitini artırır. 10 saniyelik pencerede ölçülen tıklama hızın kadar CPC alırsın ama bu limit tarafından sınırlanır. Level arttıkça limit yükselir.
          </Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoCardTitle}>🌙 Mugetsu Master (ITM_107)</Text>
          <Text style={styles.infoCardText}>
            MR (Market Rank) submit edilirken çarpan uygular. Leaderboard sıralamasını etkiler — daha yüksek MR ile daha iyi sıraya çıkarsın.
          </Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoCardTitle}>⏱ Idle Reset</Text>
          <Text style={styles.infoCardText}>
            100 saniye boyunca hiç tıklama yapmazsan tüm combo, CPS ve CPC sıfırlanır. Soldaki sayaç geri sayımı gösterir. 10 saniye kala kırmızıya döner — dikkatli ol!
          </Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoCardTitle}>🏆 MR Box (Market Rank)</Text>
          <Text style={styles.infoCardText}>
            Sayfanın en üstündeki MR kutusu leaderboard sıramanı gösterir. Combo claim ettikçe ve MR submit ettikçe sıralaman güncellenir.
          </Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoCardTitle}>📊 Store: LFAStore</Text>
          <Text style={styles.infoCardText}>
            Bu deneyim LFAStore (Zustand) kullanır. State persist edilmez — uygulama kapatılınca combo sıfırlanır. LFA Mini ile aynı store'u paylaşır, yani burda biriktirdiğin combo Activity kartında da görünür.
          </Text>
        </View>
      </ScrollView>
      </Animated.View>

      {/* ── LFA Dock ─────────────────────────────────────── */}
      <View
        style={[styles.lfaDock, { bottom: insets.bottom + verticalScale(4) }]}
      >
        <LFA />
      </View>

      {/* ── Slash FX ─────────────────────────────────────── */}
      <SlashFXContainer />
    </View>
  );
};

export default LFAScreen;
