import React, { useCallback } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import {
  moderateScale,
} from '../../../../../utils/metrics';
import { COLORS } from '../../../../../theme/colors';
import GradientText from '../../../../../components/GradientText';
import type { CaravanTab } from '../stores/caravanContent.store';

const ICON_MAP: Record<CaravanTab, any> = {
  gold: require('../../../../../assets/images/gold-icon.png'),
  usd: require('../../../../../assets/images/usd-logo.png'),
  items: require('../../../../../assets/images/cryptohighway.png'),
};

const TABS: { key: CaravanTab; label: string }[] = [
  { key: 'gold', label: 'GOLD' },
  { key: 'usd', label: 'USD' },
  { key: 'items', label: 'ITEM' },
];

type CaravanTabBarProps = {
  activeTab: CaravanTab;
  onTabChange: (tab: CaravanTab) => void;
  usdIconUrl?: string | null;
};

const CaravanTabBar = ({ activeTab, onTabChange, usdIconUrl }: CaravanTabBarProps) => {
  const renderTab = useCallback(
    (tab: (typeof TABS)[number]) => {
      const focused = activeTab === tab.key;

      const iconSource =
        tab.key === 'usd' && usdIconUrl
          ? { uri: usdIconUrl }
          : ICON_MAP[tab.key];

      return (
        <Pressable
          key={tab.key}
          onPress={() => onTabChange(tab.key)}
          style={[
            styles.itemContainer,
            focused && styles.itemContainerActive,
            !focused && styles.itemContainerInactive,
          ]}
        >
          {tab.key === 'gold' ? (
            <View style={styles.iconCrop}>
              <Image
                source={ICON_MAP[tab.key]}
                style={styles.iconGold}
                resizeMode="cover"
              />
            </View>
          ) : (
            <Image
              source={iconSource}
              style={styles.icon}
              resizeMode="contain"
            />
          )}
          {focused ? (
            <GradientText
              color={['#20FFEA', '#B5E3A3']}
              fontSize={moderateScale(13)}
              fontFamily="Inter-SemiBold"
            >
              {tab.label}
            </GradientText>
          ) : (
            <Text style={styles.symbolText}>{tab.label}</Text>
          )}
        </Pressable>
      );
    },
    [activeTab, onTabChange, usdIconUrl],
  );

  return (
    <View style={styles.balloon}>
      <View style={styles.container}>{TABS.map(renderTab)}</View>
    </View>
  );
};

export default React.memo(CaravanTabBar);

const styles = StyleSheet.create({
  balloon: {
    backgroundColor: COLORS.black20,
    borderRadius: moderateScale(12),
    padding: moderateScale(4),
  },
  container: {
    flexDirection: 'row',
    gap: moderateScale(4),
  },
  itemContainer: {
    flex: 1,
    height: moderateScale(32),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: moderateScale(8),
    gap: 6,
  },
  itemContainerActive: {
    backgroundColor: COLORS.cyan10,
  },
  itemContainerInactive: {
    opacity: 0.4,
  },
  icon: {
    width: moderateScale(18),
    height: moderateScale(18),
    borderRadius: moderateScale(9),
  },
  iconCrop: {
    width: moderateScale(18),
    height: moderateScale(18),
    borderRadius: moderateScale(9),
    overflow: 'hidden',
  },
  iconGold: {
    width: moderateScale(24),
    height: moderateScale(24),
    marginTop: moderateScale(-3),
    marginLeft: moderateScale(-3),
  },
  symbolText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
    color: COLORS.textMutedDark5,
  },
});
