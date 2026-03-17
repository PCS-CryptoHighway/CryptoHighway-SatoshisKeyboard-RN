import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../../utils/metrics';
import { COLORS } from '../../../../../theme/colors';
import type { CaravanTab } from '../stores/caravanContent.store';

type CaravanTabBarProps = {
  activeTab: CaravanTab;
  onTabChange: (tab: CaravanTab) => void;
};

const TABS: { key: CaravanTab; labelKey: string }[] = [
  { key: 'items', labelKey: 'caravan.tab.items' },
  { key: 'gold', labelKey: 'caravan.tab.gold' },
  { key: 'usd', labelKey: 'caravan.tab.usd' },
];

const CaravanTabBar = ({ activeTab, onTabChange }: CaravanTabBarProps) => {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      {TABS.map(tab => {
        const focused = activeTab === tab.key;
        return (
          <Pressable
            key={tab.key}
            onPress={() => onTabChange(tab.key)}
            style={[styles.tab, focused && styles.tabFocused]}
          >
            <Text style={[styles.label, focused && styles.labelFocused]}>
              {t(tab.labelKey)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

export default React.memo(CaravanTabBar);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(4),
    paddingBottom: verticalScale(12),
  },
  tab: {
    paddingVertical: verticalScale(8),
    paddingHorizontal: horizontalScale(12),
    borderRadius: moderateScale(8),
  },
  tabFocused: {
    backgroundColor: COLORS.cyan20,
  },
  label: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
    color: COLORS.textMutedDark5,
  },
  labelFocused: {
    color: COLORS.cyan,
  },
});
