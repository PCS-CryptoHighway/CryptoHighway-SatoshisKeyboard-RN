import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Avatar from '../../../../components/Avatar';
import { Icon } from '../../../../components/Icon';
import { useProfile } from '../../../../hook/profile/profile.hook';
import { COLORS } from '../../../../theme/colors';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../utils/metrics';

const ProfileCard = () => {
  const { data: profile } = useProfile();

  return (
    <Pressable style={styles.container}>
      <Avatar size={40} />

      <View style={styles.profileInfo}>
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>
            {profile?.name ?? ''}
          </Text>
          <Icon name="check-badge" width={12} height={12} style={styles.badge} />
        </View>

        <Text style={styles.username} numberOfLines={1}>
          {profile?.username ?? ''}
        </Text>
      </View>

      <Icon
        name="plus-circle"
        width={24}
        height={24}
        style={styles.trailingIcon}
      />
    </Pressable>
  );
};

export default ProfileCard;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(16),
    borderRadius: moderateScale(24),
    backgroundColor: COLORS.black20,
  },
  profileInfo: {
    flex: 1,
    marginHorizontal: horizontalScale(12),
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  name: {
    flexShrink: 1,
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(16),
    color: COLORS.white,
  },
  badge: {
    marginLeft: horizontalScale(4),
  },
  username: {
    marginTop: verticalScale(2),
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    color: COLORS.white40,
  },
  trailingIcon: {
    marginLeft: horizontalScale(12),
  },
});
