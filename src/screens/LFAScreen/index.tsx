import React, { useMemo } from 'react';
import { StyleSheet, View, Text, ScrollView, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { COLORS } from '../../theme/colors';
import LFA from '../../components/LFA/LFA';
import { useLFAStore } from '../../store/LFA/LFAStore';

const SLOT_COUNT = 3;

const LFAScreen = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const combo = useLFAStore(state => state.combo);
  const cps = useLFAStore(state => state.cps);
  const items = useLFAStore(state => state.items);

  const slots = useMemo(() => {
    const nextSlots: (typeof items[number] | null)[] = Array(SLOT_COUNT).fill(
      null,
    );

    items.forEach(item => {
      if (
        item.equippedSlot !== null &&
        item.equippedSlot >= 0 &&
        item.equippedSlot < SLOT_COUNT
      ) {
        nextSlots[item.equippedSlot] = item;
      }
    });

    return nextSlots;
  }, [items]);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.contentContainer,
          {
            paddingTop: insets.top + verticalScale(16),
            paddingBottom: insets.bottom + verticalScale(180),
          },
        ]}
      >
        <View
          style={[styles.statsCard, { backgroundColor: theme.colors.surfaceVariant2 }]}
        >
          <View style={styles.statRow}>
            <Text style={[styles.statLabel, { color: theme.colors.text.muted }]}>
              Combo
            </Text>
            <Text style={[styles.statValue, { color: theme.colors.onBackground }]}>
              {Math.floor(combo).toLocaleString()}
            </Text>
          </View>
          <View style={[styles.divider, { backgroundColor: COLORS.white10 }]} />
          <View style={styles.statRow}>
            <Text style={[styles.statLabel, { color: theme.colors.text.muted }]}>
              CPS
            </Text>
            <Text style={[styles.statValue, { color: '#00F6FF' }]}>
              {cps.toFixed(1)}
            </Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.colors.onBackground }]}>
            Item Slots
          </Text>
          <Text style={[styles.sectionMeta, { color: theme.colors.text.muted2 }]}>
            3 Slot
          </Text>
        </View>

        <View style={styles.slotsRow}>
          {slots.map((slotItem, index) => {
            const slotColor = slotItem?.metadata?.color || COLORS.white10;

            return (
              <View
                key={`slot-${index}`}
                style={[
                  styles.slotCard,
                  {
                    borderColor: slotColor,
                    backgroundColor: slotItem
                      ? `${slotColor}22`
                      : theme.colors.surfaceVariant,
                  },
                ]}
              >
                <Text
                  style={[styles.slotIndex, { color: theme.colors.text.muted2 }]}
                >
                  SLOT {index + 1}
                </Text>
                <Text
                  style={[
                    styles.slotName,
                    {
                      color: slotItem ? slotColor : theme.colors.text.muted,
                    },
                  ]}
                >
                  {slotItem ? slotItem.name : 'Empty'}
                </Text>
              </View>
            );
          })}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.colors.onBackground }]}>
            Items
          </Text>
          <Text style={[styles.sectionMeta, { color: theme.colors.text.muted2 }]}>
            {items.length}
          </Text>
        </View>

        {items.map(item => {
          const equipped = item.equippedSlot !== null;
          const color = item.metadata?.color || '#8E8E93';

          return (
            <View
              key={item.id}
              style={[
                styles.itemCard,
                {
                  borderColor: equipped ? color : COLORS.white10,
                  backgroundColor: theme.colors.surfaceVariant2,
                },
              ]}
            >
              <View style={[styles.itemDot, { backgroundColor: color }]} />

              <View style={styles.itemInfo}>
                <Text style={[styles.itemName, { color: theme.colors.onBackground }]}>
                  {item.name}
                </Text>
                <Text
                  style={[styles.itemDescription, { color: theme.colors.text.muted }]}
                >
                  {item.description || item.itemCode}
                </Text>
              </View>

              <View
                style={[
                  styles.itemBadge,
                  {
                    backgroundColor: equipped
                      ? `${color}22`
                      : theme.colors.surfaceVariant,
                    borderColor: equipped ? color : COLORS.white10,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.itemBadgeText,
                    {
                      color: equipped ? color : theme.colors.onBackground,
                    },
                  ]}
                >
                  {equipped ? `Equipped #${(item.equippedSlot ?? 0) + 1}` : 'In Bag'}
                </Text>
              </View>
            </View>
          );
        })}
      </ScrollView>

      <View
        style={[
          styles.lfaDock,
          {
            bottom: insets.bottom + verticalScale(78),
          },
        ]}
      >
        <LFA />
      </View>
    </View>
  );
};

export default LFAScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: horizontalScale(16),
  },
  statsCard: {
    marginTop: verticalScale(8),
    borderRadius: moderateScale(14),
    padding: moderateScale(14),
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
  },
  statValue: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(20),
  },
  divider: {
    marginVertical: verticalScale(10),
    height: 1,
  },
  sectionHeader: {
    marginTop: verticalScale(20),
    marginBottom: verticalScale(10),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(16),
  },
  sectionMeta: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
  },
  slotsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: horizontalScale(8),
  },
  slotCard: {
    flex: 1,
    minHeight: verticalScale(78),
    borderRadius: moderateScale(12),
    borderWidth: 1,
    padding: moderateScale(10),
    justifyContent: 'space-between',
  },
  slotIndex: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(10),
  },
  slotName: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(12),
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: moderateScale(12),
    borderWidth: 1,
    paddingVertical: verticalScale(10),
    paddingHorizontal: horizontalScale(12),
    marginBottom: verticalScale(8),
  },
  itemDot: {
    width: moderateScale(10),
    height: moderateScale(10),
    borderRadius: moderateScale(5),
    marginRight: horizontalScale(10),
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(13),
  },
  itemDescription: {
    marginTop: verticalScale(2),
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(11),
  },
  itemBadge: {
    borderRadius: moderateScale(8),
    borderWidth: 1,
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(6),
    minWidth: horizontalScale(90),
    alignItems: 'center',
  },
  itemBadgeText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(10),
  },
  lfaDock: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
});
