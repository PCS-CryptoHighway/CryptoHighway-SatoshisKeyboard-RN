// src/navigation/TabBarHeader.tsx
import React, { useCallback } from 'react';
import { BottomTabHeaderProps } from '@react-navigation/bottom-tabs';
import { NativeStackHeaderProps } from '@react-navigation/native-stack';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { TYPOGRAPHY } from '../../theme/typography';
import { verticalScale } from '../../utils/metrics';
import { COLORS } from '../../theme/colors';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSidebarStore } from '../../store/sidebarStore';
import { useProfile } from '../../hook/profile/profile.hook';
import { useUnreadCount } from '../../hook/notification.hook';
import { horizontalScale, moderateScale } from '../../utils/metrics';

type TabHeaderProps = BottomTabHeaderProps | NativeStackHeaderProps;

const TabBarHeader: React.FC<TabHeaderProps> = ({
  route,
  navigation,
  options,
}) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { data: profile } = useProfile();
  const openSidebar = useSidebarStore(state => state.open);
  const title =
    typeof options.headerTitle === 'string'
      ? options.headerTitle
      : (options.title as string) ?? route.name;

  const handleProfilePress = () => {
    navigation.navigate('Profile', { screen: 'Profile' });
  };

  const handleTitlePress = useCallback(() => {
    openSidebar();
  }, [openSidebar]);

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + verticalScale(12),
          paddingBottom: verticalScale(12),
        },
        {
          backgroundColor: theme.colors.background,
          borderBottomWidth: 1,
          borderBottomColor: COLORS.border,
        },
      ]}
    >
      <TouchableOpacity onPress={handleTitlePress} activeOpacity={0.7}>
        <Text
          numberOfLines={1}
          ellipsizeMode="tail"
          style={[TYPOGRAPHY.tabTitle, { color: theme.colors.onBackground }]}
        >
          {title}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.avatarBtn} onPress={handleProfilePress}>
        <Image source={{ uri: profile?.avatarUrl }} style={[styles.avatar]} />
        <Badge />
      </TouchableOpacity>
    </View>
  );
};

const Badge = () => {
  const { data: unreadData } = useUnreadCount();
  const unreadCount = unreadData?.count ?? 0;
  const { theme } = useTheme();

  if (unreadCount <= 0) return null;

  const countDisplay = unreadCount > 9 ? '+9' : unreadCount;

  return (
    <View
      style={[styles.badgeContainer, { backgroundColor: theme.colors.error }]}
    >
      <Text style={styles.badgeText}>{countDisplay}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  avatarBtn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: verticalScale(24),
    height: verticalScale(24),
    borderRadius: verticalScale(16),
    backgroundColor: '#D9D9D9',
    borderWidth: StyleSheet.hairlineWidth,
  },
  badgeContainer: {
    position: 'absolute',
    top: -verticalScale(4),
    right: -horizontalScale(4),
    minWidth: horizontalScale(16),
    height: verticalScale(16),
    borderRadius: verticalScale(8),
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: horizontalScale(2),
    borderWidth: 1,
    borderColor: COLORS.black, // Match header bg to create cutoff effect
  },
  badgeText: {
    ...TYPOGRAPHY.caption,
    fontSize: moderateScale(9),
    color: COLORS.white,
    fontWeight: 'bold',
    lineHeight: verticalScale(14), // Adjust for vertical centering
  },
});

export default React.memo(TabBarHeader);
