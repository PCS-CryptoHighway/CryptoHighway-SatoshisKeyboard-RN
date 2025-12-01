// ProfileHeader.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import GearSix from '../../assets/icons/GearSix.svg';
import { COLORS } from '../../theme/colors';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useProfile } from '../../hook/profile/profile.hook';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { ProfileStackParamList } from '../types';

const DEFAULT_AVATAR = 'https://i.pravatar.cc/100?img=3';

const ProfileHeader: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { data: profile } = useProfile();
  const username = profile?.username ?? '';
  const navigation = useNavigation<NavigationProp<ProfileStackParamList>>();
  const handleSettingsPress = () => {
    navigation.navigate('Settings');
  };
  const handleAvatarPress = () => {
    navigation.navigate('AccountInfo');
  };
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
      <View style={styles.headerRow}>
        {/* Avatar */}
        <TouchableOpacity
          onPress={handleAvatarPress}
          style={styles.avatarButton}
          activeOpacity={0.7}
        >
          <Image
            source={{ uri: profile?.avatarUrl || DEFAULT_AVATAR }}
            style={styles.avatar}
          />
        </TouchableOpacity>

        {/* Username */}
        <TouchableOpacity onPress={handleAvatarPress} activeOpacity={0.7}>
          <Text
            style={[
              styles.username,
              {
                color: theme.colors.onBackground,
              },
            ]}
          >
            {`@${username}`}
          </Text>
        </TouchableOpacity>

        {/* Spacer */}
        <View style={styles.spacer} />

        {/* Settings Button */}
        <TouchableOpacity
          onPress={handleSettingsPress}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <GearSix
            width={horizontalScale(24)}
            height={horizontalScale(24)}
            fill={theme.colors.text.muted2}
          />
        </TouchableOpacity>
      </View>

      {/* Divider */}
      <View
        style={[
          styles.divider,
          {
            backgroundColor: theme.colors.surfaceVariant,
          },
        ]}
      />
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(8),
  },
  avatarButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: horizontalScale(24),
    height: horizontalScale(24),
    borderRadius: horizontalScale(12),
    backgroundColor: '#D9D9D9',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#CCC',
  },
  username: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(22),
    marginLeft: horizontalScale(8),
  },
  spacer: {
    flex: 1,
  },
  divider: {
    height: verticalScale(1),
    marginTop: verticalScale(12),
  },
});

export default ProfileHeader;
