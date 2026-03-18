import React, { memo, useCallback } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../../utils/metrics';
import { COLORS } from '../../../../../theme/colors';
import { SignalProTab } from '../types';

type SignalProTabBarProps = {
  activeTab: SignalProTab;
  onTabChange: (tab: SignalProTab) => void;
};

const TABS: { key: SignalProTab; labelKey: string }[] = [
  { key: 'current', labelKey: 'signal.tabs.current' },
  { key: 'history', labelKey: 'signal.tabs.history' },
  { key: 'cards', labelKey: 'signal.tabs.myCards' },
];

const SignalProTabBar = ({ activeTab, onTabChange }: SignalProTabBarProps) => {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      {TABS.map(tab => {
        const active = activeTab === tab.key;
        return (
          <TabItem
            key={tab.key}
            tabKey={tab.key}
            label={t(tab.labelKey)}
            active={active}
            onPress={onTabChange}
          />
        );
      })}
    </View>
  );
};

const TabItem = memo(
  ({
    tabKey,
    label,
    active,
    onPress,
  }: {
    tabKey: SignalProTab;
    label: string;
    active: boolean;
    onPress: (tab: SignalProTab) => void;
  }) => {
    const handlePress = useCallback(() => onPress(tabKey), [onPress, tabKey]);

    return (
      <Pressable
        onPress={handlePress}
        style={[styles.tab, active && styles.tabActive]}
      >
        <Text style={[styles.tabText, active && styles.tabTextActive]}>
          {label}
        </Text>
      </Pressable>
    );
  },
);

export default memo(SignalProTabBar);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: horizontalScale(8),
    paddingHorizontal: horizontalScale(4),
    marginBottom: verticalScale(12),
  },
  tab: {
    paddingVertical: verticalScale(8),
    paddingHorizontal: horizontalScale(16),
    borderRadius: verticalScale(12),
    backgroundColor: COLORS.white5,
  },
  tabActive: {
    backgroundColor: COLORS.cyan,
  },
  tabText: {
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Medium',
    color: COLORS.white,
  },
  tabTextActive: {
    color: COLORS.dark,
  },
});
