import React, { memo, useCallback } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useTranslation } from 'react-i18next';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../../utils/metrics';
import { ekranStili } from '../../../../../sk/ekran/tema';
import { K } from '../../../../../sk/ekran/klasik';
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
  const styles = useStyles();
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
    const styles = useStyles();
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

const useStyles = ekranStili(r => ({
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
    backgroundColor: r('girdi', K.white5),
  },
  tabActive: {
    backgroundColor: r('vurgu', K.cyan),
  },
  tabText: {
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Medium',
    color: r('metin', K.white),
  },
  tabTextActive: {
    color: r('vurguUstu', K.dark),
  },
}));
