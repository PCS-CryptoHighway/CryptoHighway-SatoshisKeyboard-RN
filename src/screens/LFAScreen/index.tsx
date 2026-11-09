import React, { useMemo, useCallback, useState, useEffect } from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { Text } from '../../sk/harf/Metin';
import { buyukHarf } from '../../sk/harf/harf';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useRenk, type RenkFn } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import { GizliSekmeBasligi } from '../../navigations/gizliSekme';
import LFA from '../../components/LFA/LFA';
import MRBox from '../../components/LFA/MRBox';
import { SlashFXContainer } from '../../components/LFA/SlashFX';
import { selectCombo, useLFAStore } from '../../store/LFA/LFAStore';
import {
  useEquippedLFAItems,
  useEnvanterHaritasi,
  useLfaKunye,
  useLFAGameItems,
  useEquipItem,
  useUnequipItem,
} from '../../hook/LFA/lfa.hook';
import { useRefinementBlueprints } from '../../hook/refinement/useRefinement';
import { ILFAGameItem } from '../../services/inventory/inventory.types';
import { useStyles } from './styles';
import { esyaAdi } from '../../sk/lfa/rozetPasif';
import {
  ATES_KODU,
  BILINMEYEN_IKON,
  KlasikKart,
  kanalSatiri,
  klasikKatalog,
  klasikSus,
  kunyeMetni,
} from '../../sk/lfa/klasikKatalog';
import { seciliParaDili } from '../../sk/para/sanalDolar';

const SLOT_COUNT = 3;

// KARAR 106 (RN Blok 299/314): katalog, ad, açıklama ve stat CÜMLESİ SUNUCUDAN
// (`sk/lfa/klasikKatalog` · künye ucu, motorun okuduğu sayı — KARAR 109); ikon/renk yalnız
// kozmetik (`klasikSus`, Server koduyla).

// ── CPS-based gradient colors ────────────────────────────────
const getCpsGradient = (cpsVal: number, r: RenkFn): string[] => {
  if (cpsVal >= 8) {
    return [
      r('kimlik', K.white),
      r('kimlik', K.hF1F5F9),
      r('kimlik', K.hE2E8F0),
    ]; // White
  }
  if (cpsVal === 7) {
    return [
      r('kimlik', K.h16A34A),
      r('kimlik', K.lfaEmerald),
      r('kimlik', K.h0D9488),
    ]; // Green
  }
  if (cpsVal === 6) {
    return [
      r('kimlik', K.hDC2626),
      r('kimlik', K.hEF4444),
      r('kimlik', K.hEC4899),
    ]; // Red
  }
  if (cpsVal === 5) {
    return [
      r('kimlik', K.hEAB308),
      r('kimlik', K.hFACC15),
      r('kimlik', K.lfaAmber),
    ]; // Yellow
  }
  if (cpsVal === 4) {
    return [
      r('kimlik', K.hF97316),
      r('kimlik', K.hFB923C),
      r('kimlik', K.hD97706),
    ]; // Orange
  }
  return [r('kimlik', K.dark), r('kimlik', K.h1F2937), r('kimlik', K.dark)]; // Black (< 4)
};

// ── Pixel Corner ─────────────────────────────────────────────
const PixelCorner = ({ position }: { position: 'tl' | 'tr' | 'bl' | 'br' }) => {
  const r = useRenk();
  const isTop = position === 'tl' || position === 'tr';
  const isLeft = position === 'tl' || position === 'bl';
  return (
    <View style={{ position: 'absolute', ...(isTop ? { top: 0 } : { bottom: 0 }), ...(isLeft ? { left: 0 } : { right: 0 }) }}>
      <View style={{ position: 'absolute', width: 8, height: 8, backgroundColor: r('kimlik', K.aFFFFFF_40), ...(isTop ? { top: isLeft ? 8 : 8 } : { bottom: isLeft ? 8 : 8 }), ...(isLeft ? { left: 0 } : { right: 0 }) }} />
      <View style={{ position: 'absolute', width: 8, height: 8, backgroundColor: r('kimlik', K.aFFFFFF_40), ...(isTop ? { top: 0 } : { bottom: 0 }), ...(isLeft ? { left: 8 } : { right: 8 }) }} />
    </View>
  );
};

const LFAScreen = () => {
  const r = useRenk();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { t } = useTranslation();

  // Combo, fire stack'leri ve faz SUNUCUDAN (KARAR 73); CPS/CPC yalnız ölçüm.
  const combo = useLFAStore(selectCombo);
  const cps = useLFAStore(state => state.cps);
  const cpc = useLFAStore(state => state.cpc);
  const fireStacks = useLFAStore(state => state.fireStacks);
  const lastWindowTime = useLFAStore(state => state.lastWindowTime);
  const equippedItems = useLFAStore(state => state.equippedItems);
  const isOnegetsuActive = useLFAStore(state => state.isOmegatsuActive);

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

  const cpcRefreshSecondsLeft = Math.max(
    0,
    Math.ceil((10_000 - (now - lastWindowTime)) / 1000),
  );
  const hasFireEquipped = equippedItems[ATES_KODU] !== undefined;

  const { data: equippedData } = useEquippedLFAItems(true);
  const { data: inventoryData } = useLFAGameItems();
  const { data: blueprints } = useRefinementBlueprints();
  const { data: haritaData } = useEnvanterHaritasi();
  const { data: kunyeData } = useLfaKunye();
  const dil = seciliParaDili();

  const equipMutation = useEquipItem();
  const unequipMutation = useUnequipItem();

  // Katalog: kuşanılı → sahip → sahip olunmayan (LFA düşüşü), hepsi sunucu satırı.
  const kartlar = useMemo<KlasikKart[]>(
    () =>
      klasikKatalog({
        blueprints,
        sahipler: inventoryData?.data,
        kusanililar: equippedData?.data,
        harita: haritaData?.data,
        kunye: kunyeData?.data,
      }),
    [blueprints, inventoryData, equippedData, haritaData, kunyeData],
  );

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
    (kart: KlasikKart) => {
      if (nextFreeSlot === -1 || kart.userItemId === null) return;
      // Başarı hissi kancada (iOS LFAViewModel: playEquip(tier:) + fire(.success)).
      // Seviye sunucu satırından (yoksa null → his tabanı kademesi; ZERO LAW: ekranda 0 basılmaz).
      equipMutation.mutate({ userItemId: kart.userItemId, slot: nextFreeSlot, level: kart.level, itemCode: kart.itemCode });
    },
    [equipMutation, nextFreeSlot],
  );

  const handleUnequip = useCallback(
    (slot: number) => {
      unequipMutation.mutate(slot);
    },
    [unequipMutation],
  );

  return (
    <View style={[styles.container, { backgroundColor: r('derinlik', K.lfaBg) }]}>
      {/* X94 (X76 R8): Classic gizli sekmede başlık + geri; SK'de çizilmez. */}
      <GizliSekmeBasligi baslik={t('lfa.screen.title')} />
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
          colors={getCpsGradient(cps, r)}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.statsCard,
            {
              borderColor: r('cizgi', K.white2 + '12', 0.07),
            },
          ]}
        >
          {/* 16-bit Pixel Corners */}
          <PixelCorner position="tl" />
          <PixelCorner position="tr" />
          <PixelCorner position="bl" />
          <PixelCorner position="br" />

          {/* Fire stacks — sunucunun otokombo sayacı (100 sn'de söner) */}
          <View style={styles.idleRow}>
            <Text style={[styles.idleLabel, { color: r('soluk', K.textMutedDark2) }]}>
              🔥 {buyukHarf(t('lfa.screen.fireStacks'), 'dil')}
            </Text>
            <Text
              style={[
                styles.idleValue,
                fireStacks > 0
                  ? styles.idleValueDanger
                  : { color: r('metinYumusak', K.textMutedDark) },
              ]}
            >
              {fireStacks}
            </Text>
          </View>

          <View style={styles.statsRow}>
            {/* Combo */}
            <View style={[styles.statBox, styles.statBoxCombo]}>
              <Text style={[styles.statBoxLabel, styles.statBoxComboLabel]}>
                {buyukHarf(t('lfa.screen.combo'), 'dil')}
              </Text>
              <Text style={[styles.statBoxValue, styles.statBoxComboValue]}>
                {Math.floor(combo).toLocaleString()}
              </Text>
            </View>

            {/* CPS */}
            <View style={[styles.statBox, styles.statBoxCps]}>
              <Text style={[styles.statBoxLabel, styles.statBoxCpsLabel]}>
                {buyukHarf(t('lfa.screen.cps'), 'dil')}
              </Text>
              <Text style={[styles.statBoxValue, styles.statBoxCpsValue]}>
                {cps.toFixed(1)}
              </Text>
              {hasFireEquipped && fireStacks > 0 ? (
                <Text style={[styles.statBoxSub, styles.statBoxCpsHot]}>
                  🔥 {fireStacks} {t('lfa.screen.fireStacks')}
                </Text>
              ) : (
                <Text style={[styles.statBoxSub, { color: r('metinYumusak', K.textMutedDark) }]}>
                  {t('lfa.screen.autoPerSec')}
                </Text>
              )}
            </View>

            {/* CPC */}
            <View style={[styles.statBox, styles.statBoxCpc]}>
              <Text style={[styles.statBoxLabel, styles.statBoxCpcLabel]}>
                {buyukHarf(t('lfa.screen.cpc'), 'dil')}
              </Text>
              <Text style={[styles.statBoxValue, styles.statBoxCpcValue]}>
                {cpc.toFixed(1)}
              </Text>
              <Text style={[styles.statBoxSub, { color: r('metinYumusak', K.textMutedDark) }]}>
                ↻ {t('lfa.classic.secondsShort', { n: cpcRefreshSecondsLeft })}
              </Text>
            </View>
          </View>
        </LinearGradient>

        {/* ── Slots ──────────────────────────────────────── */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: r('metin', K.white2) }]}>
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
            const sus = slotItem ? klasikSus(slotItem.itemCode) : null;
            const color = sus?.renk ?? r('kimlik', K.h4B5563);

            return (
              <Pressable
                key={`slot-${index}`}
                onPress={() => slotItem && handleUnequip(index)}
                style={[
                  styles.slotCard,
                  {
                    borderColor: slotItem
                      ? color + '60'
                      : r('cizgi', K.white2 + '18', 0.09),
                    backgroundColor: slotItem
                      ? color + '12'
                      : r('kart', K.surfaceDark4),
                  },
                ]}
              >
                <View style={[styles.slotGlow, { backgroundColor: color }]} />
                <Text style={[styles.slotLabel, { color: r('soluk', K.textMutedDark2) }]}>
                  {buyukHarf(t('lfa.screen.slot'), 'dil')} {index + 1}
                </Text>
                {slotItem ? (
                  <>
                    <Text style={styles.itemIconText}>
                      {sus?.ikon ?? BILINMEYEN_IKON}
                    </Text>
                    <Text
                      style={[styles.slotItemName, { color }]}
                      numberOfLines={1}
                    >
                      {esyaAdi(slotItem.itemCode, slotItem.name)}
                    </Text>
                  </>
                ) : (
                  <Text style={[styles.slotEmpty, { color: r('metinYumusak', K.textMutedDark) }]}>
                    {t('lfa.screen.empty')}
                  </Text>
                )}
              </Pressable>
            );
          })}
        </View>

        {/* ── Item List ──────────────────────────────────── */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: r('metin', K.white2) }]}>
            {t('lfa.classic.itemsTitle')}
          </Text>
        </View>

        {kartlar.map((kart: KlasikKart) => {
          const sus = klasikSus(kart.itemCode);
          const renk = sus?.renk ?? r('kimlik', K.h4B5563);
          const ikon = sus?.ikon ?? BILINMEYEN_IKON;
          const level = kart.level;
          const isEquipped = kart.equippedSlot !== null;
          const kunyeCumlesi = kunyeMetni(kart, dil);

          if (!kart.sahip) {
            // "Sahip değilsin" kartı: sunucu adı + nereden kazanılır (harita kanalları; yoksa sunucunun boş-durum cümlesi).
            // + künye cümlesi (sahipsiz: şablonun kendi sözü, sayı yok — KARAR 109).
            const nereden = [
              ...(kart.kanallar.length > 0 ? kart.kanallar.map(k => kanalSatiri(k, dil)) : [kart.bosDurumMetni]),
              kunyeCumlesi,
            ].filter(Boolean).join('\n');
            return (
              <View
                key={kart.anahtar}
                style={[
                  styles.notOwnedCard,
                  {
                    borderColor: renk + '30',
                    backgroundColor: r('kart', K.surfaceDark4),
                  },
                ]}
              >
                <View
                  style={[
                    styles.notOwnedIcon,
                    { backgroundColor: renk + '18' },
                  ]}
                >
                  <Text style={styles.itemIconText}>
                    {ikon}
                  </Text>
                </View>
                <View style={styles.notOwnedInfo}>
                  <Text style={[styles.notOwnedName, { color: r('metinYumusak', K.textMutedDark) }]}>
                    {kart.ad}
                  </Text>
                  {nereden ? (
                    <Text style={[styles.notOwnedDesc, { color: r('soluk', K.textMutedDark2) }]}>
                      {nereden}
                    </Text>
                  ) : null}
                </View>
                <Text
                  style={[
                    styles.notOwnedTag,
                    {
                      color: r('soluk', K.textMutedDark2),
                      borderColor: r('cizgi', K.white2 + '20', 0.125),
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
              key={kart.anahtar}
              style={[
                styles.itemCard,
                {
                  borderColor: isEquipped
                    ? renk + '50'
                    : r('cizgi', K.white2 + '14', 0.08),
                  backgroundColor: r('kart', K.white10),
                },
              ]}
            >
              {/* Left color bar */}
              <View
                style={[
                  styles.itemColorBar,
                  {
                    backgroundColor: isEquipped
                      ? renk
                      : 'transparent',
                  },
                ]}
              />

              <View style={styles.itemCardInner}>
                {/* Icon */}
                <View
                  style={[
                    styles.itemIcon,
                    { backgroundColor: renk + '20' },
                  ]}
                >
                  <Text style={styles.itemIconText}>
                    {ikon}
                  </Text>
                </View>

                {/* Info */}
                <View style={styles.itemInfo}>
                  <Text style={[styles.itemName, { color: r('metin', K.white2) }]}>
                    {kart.ad}
                  </Text>
                  {kart.aciklama ? (
                    <Text
                      style={[styles.itemDescription, { color: r('metinYumusak', K.textMutedDark) }]}
                      numberOfLines={2}
                    >
                      {kart.aciklama}
                    </Text>
                  ) : null}

                  {/* Stat row — Server künye cümlesi, motorun okuduğu sayıyla (KARAR 106 S3 · 109); uyuyan hâl soluk */}
                  {kunyeCumlesi ? (
                    <View style={styles.itemStatRow}>
                      <Text
                        style={[
                          styles.itemStatValue,
                          { color: kart.kunye?.hal === 'UYUYAN' ? r('soluk', K.textMutedDark2) : renk },
                        ]}
                      >
                        {kunyeCumlesi}
                      </Text>
                    </View>
                  ) : null}
                </View>

                {/* Actions */}
                <View style={styles.itemActions}>
                  {/* Level badge — seviye sunucudan; yoksa çizilmez (ZERO LAW) */}
                  {level !== null ? (
                    <View
                      style={[
                        styles.levelBadge,
                        { backgroundColor: renk + '20' },
                      ]}
                    >
                      <Text
                        style={[styles.levelBadgeText, { color: renk }]}
                      >
                        {t('lfa.items.level', { level })}
                      </Text>
                    </View>
                  ) : null}

                  {isEquipped ? (
                    <Pressable
                      onPress={() =>
                        kart.equippedSlot !== null &&
                        handleUnequip(kart.equippedSlot)
                      }
                      style={[
                        styles.equipButton,
                        {
                          backgroundColor: renk + '18',
                          borderColor: renk + '60',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.equipButtonText,
                          { color: renk },
                        ]}
                      >
                        {t('lfa.screen.unequip')}
                      </Text>
                    </Pressable>
                  ) : (
                    <Pressable
                      onPress={() => handleEquip(kart)}
                      disabled={nextFreeSlot === -1}
                      style={[
                        styles.equipButton,
                        {
                          backgroundColor:
                            nextFreeSlot === -1
                              ? r('girdi', K.surfaceDark4)
                              : renk + '22',
                          borderColor:
                            nextFreeSlot === -1
                              ? r('cizgi', K.white2 + '20', 0.125)
                              : renk + '80',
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
                                ? r('metinYumusak', K.textMutedDark)
                                : renk,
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
        <Text style={styles.infoTitle}>{t('lfa.classic.info.title')}</Text>

        <View style={styles.infoCard}>
          <Text style={styles.infoCardTitle}>{t('lfa.classic.info.goalTitle')}</Text>
          <Text style={styles.infoCardText}>{t('lfa.classic.info.goalBody')}</Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoCardTitle}>{t('lfa.classic.info.statsTitle')}</Text>
          <Text style={styles.infoCardText}>{t('lfa.classic.info.statsBody')}</Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoCardTitle}>{t('lfa.classic.info.slotsTitle')}</Text>
          <Text style={styles.infoCardText}>{t('lfa.classic.info.slotsBody')}</Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoCardTitle}>{t('lfa.classic.info.fireTitle')}</Text>
          <Text style={styles.infoCardText}>{t('lfa.classic.info.fireBody')}</Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoCardTitle}>{t('lfa.classic.info.ultimateTitle')}</Text>
          <Text style={styles.infoCardText}>{t('lfa.classic.info.ultimateBody')}</Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoCardTitle}>{t('lfa.classic.info.cpsMasterTitle')}</Text>
          <Text style={styles.infoCardText}>{t('lfa.classic.info.cpsMasterBody')}</Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoCardTitle}>{t('lfa.classic.info.mugetsuTitle')}</Text>
          <Text style={styles.infoCardText}>{t('lfa.classic.info.mugetsuBody')}</Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoCardTitle}>{t('lfa.classic.info.idleTitle')}</Text>
          <Text style={styles.infoCardText}>{t('lfa.classic.info.idleBody')}</Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoCardTitle}>{t('lfa.classic.info.mrBoxTitle')}</Text>
          <Text style={styles.infoCardText}>{t('lfa.classic.info.mrBoxBody')}</Text>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoCardTitle}>{t('lfa.classic.info.storeTitle')}</Text>
          <Text style={styles.infoCardText}>{t('lfa.classic.info.storeBody')}</Text>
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
