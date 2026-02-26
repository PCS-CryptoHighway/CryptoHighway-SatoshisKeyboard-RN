import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { verticalScale } from '../utils/metrics';
import { COLORS } from '../theme/colors';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../providers/ThemeProvider/ThemeProvider';
import { TYPOGRAPHY } from '../theme/typography';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { TerminalTabParamList } from '../navigations/types';
import React from 'react';
import { useProfile } from '../hook/profile/profile.hook';

const DEFAULT_AVATAR = 'https://i.pravatar.cc/100?img=3';

type TabHeaderProps = {
  title: string;
  onTitlePress: () => void;
  onAvatarPress?: () => void;
};

const TabHeader = ({ title, onTitlePress, onAvatarPress }: TabHeaderProps) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp<TerminalTabParamList>>();
  const { data: profile } = useProfile();
  const handleAvatarPress =
    onAvatarPress ??
    (() => navigation.navigate('Profile', { screen: 'ProfileScreen' }));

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
      <TouchableOpacity onPress={onTitlePress} activeOpacity={0.7}>
        <Text
          numberOfLines={1}
          ellipsizeMode="tail"
          style={[TYPOGRAPHY.tabTitle, { color: theme.colors.onBackground }]}
        >
          {title}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.avatarBtn} onPress={handleAvatarPress}>
        <Image
          source={{ uri: profile?.avatarUrl || DEFAULT_AVATAR }}
          style={[styles.avatar]}
        />
      </TouchableOpacity>
    </View>
  );
};

export default React.memo(TabHeader);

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
});
