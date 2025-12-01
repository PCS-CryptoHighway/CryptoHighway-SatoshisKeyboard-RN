// FriendsDetailItem.tsx
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import React from 'react';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import Close from '../../../assets/icons/close.svg';

interface FriendsDetailItemProps {
  username: string;
  avatar?: string;
  onDelete?: () => void;
}

const FriendsDetailItem: React.FC<FriendsDetailItemProps> = ({
  username,
  avatar,
  onDelete,
}) => {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
        },
      ]}
    >
      <Image
        source={
          avatar && avatar.startsWith('http')
            ? { uri: avatar }
            : require('../../../assets/images/human-avatar.png')
        }
        style={styles.avatar}
      />

      <Text
        style={[
          styles.username,
          {
            color: theme.colors.onBackground,
          },
        ]}
      >
        @{username}
      </Text>

      <View style={styles.spacer} />

      <TouchableOpacity
        onPress={onDelete}
        style={styles.deleteButton}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Close
          width={horizontalScale(20)}
          height={horizontalScale(20)}
          fill={theme.colors.text.muted2}
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(8),
    paddingVertical: verticalScale(4),
    borderRadius: moderateScale(4),
    marginHorizontal: horizontalScale(16),
    marginBottom: verticalScale(8),
    gap: horizontalScale(8),
  },
  avatar: {
    width: horizontalScale(48),
    height: horizontalScale(48),
    borderRadius: horizontalScale(24),
  },
  username: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(16),
  },
  spacer: {
    flex: 1,
  },
  deleteButton: {
    padding: horizontalScale(4),
  },
});

export default FriendsDetailItem;
