import React from 'react';
import { StyleSheet, Text, View, Pressable, Image } from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS } from '../../theme/colors';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';

const ProfileContainer = () => {
  const { t } = useTranslation();
  const { theme } = useTheme();

  const handlePress = () => {
    // TODO: Navigate to profile
    console.log('Profile pressed');
  };

  const handleSwitchPress = () => {
    // TODO: Navigate to profile
    console.log('Profile pressed');
  };

  return (
    <Pressable style={styles.container} onPress={handlePress}>
      <Image
        style={styles.profileImage}
        // TODO: Add actual profile image source
      />
      <View style={styles.nameContainer}>
        <Text style={[styles.username, { color: COLORS.sectionTitle }]}>
          Username
        </Text>
        <Text style={[styles.email, { color: COLORS.textMutedDark3 }]}>
          Username
        </Text>
      </View>
      <Pressable style={styles.switchContainer} onPress={handleSwitchPress}>
        <Text style={styles.switchText}>Switch</Text>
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
