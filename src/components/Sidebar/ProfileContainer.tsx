import React from 'react';
import { StyleSheet, Text, View, Pressable, Image } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../../theme/colors';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { useAuthStore } from '../../store/authStore';
import { useProfile } from '../../hook/profile/profile.hook';
import { useSidebarStore } from '../../store/sidebarStore';

const ProfileContainer = () => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const closeSidebar = useSidebarStore(s => s.close);

  const user = useAuthStore(s => s.user);
  const { data: profile } = useProfile();

  const handleProfilePress = () => {
    closeSidebar();
    navigation.navigate('Profile', { screen: 'ProfileScreen' });
  };

  return (
    <Pressable style={styles.container} onPress={handleProfilePress}>
      <Image style={styles.profileImage} source={{ uri: profile?.avatarUrl }} />
      <View style={styles.nameContainer}>
        <Text style={[styles.username, { color: COLORS.sectionTitle }]}>
          {profile?.username || 'User'}
        </Text>
        <Text
          style={[styles.email, { color: COLORS.textMutedDark3 }]}
          numberOfLines={1}
        >
          {user?.email || ''}
        </Text>
      </View>
      <Pressable style={styles.switchContainer} onPress={handleProfilePress}>
        <Text style={styles.switchText}>Profile</Text>
      </Pressable>
    </Pressable>
  );
};

export default ProfileContainer;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(8),
  },
  profileImage: {
    width: horizontalScale(40),
    height: horizontalScale(40),
    borderRadius: horizontalScale(20),
    backgroundColor: COLORS.surfaceDark3,
  },
  nameContainer: {
    flex: 1,
    marginLeft: horizontalScale(12),
    marginRight: horizontalScale(8),
  },
  username: {
    fontSize: moderateScale(15),
    fontFamily: 'Inter-Bold',
  },
  email: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Regular',
  },
  switchContainer: {
    paddingVertical: verticalScale(5),
    paddingHorizontal: horizontalScale(12),
    borderRadius: horizontalScale(10),
    backgroundColor: COLORS.primaryDark,
  },
  switchText: {
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Bold',
    color: COLORS.success,
  },
});
