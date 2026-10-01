// FriendsRequestDetailItem.tsx
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import React from 'react';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import Check from '../../../assets/icons/Check.svg';
import Cancel from '../../../assets/icons/cancel.svg';

interface FriendsRequestDetailItemProps {
  username: string;
  avatar?: string;
  onAccept?: () => void;
  onReject?: () => void;
}

const FriendsRequestDetailItem: React.FC<FriendsRequestDetailItemProps> = ({
  username,
  avatar,
  onAccept,
  onReject,
}) => {
  const r = useRenk();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: r('kart', K.surfaceDark),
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
            color: r('metin', K.white2),
          },
        ]}
      >
        @{username}
      </Text>

      <View style={styles.spacer} />

      {/* Reject Button */}
      <TouchableOpacity
        onPress={onReject}
        style={[
          styles.actionButton,
          {
            backgroundColor: r('zarar', K.error),
          },
        ]}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Cancel
          width={horizontalScale(14)}
          height={horizontalScale(14)}
          fill={r('metin', K.white)}
        />
      </TouchableOpacity>

      {/* Accept Button */}
      <TouchableOpacity
        onPress={onAccept}
        style={[
          styles.actionButton,
          {
            backgroundColor: r('vurgu', K.cyan),
          },
        ]}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Check
          width={horizontalScale(14)}
          height={horizontalScale(14)}
          fill={r('vurguUstu', K.white)}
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
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(16),
  },
  spacer: {
    flex: 1,
  },
  actionButton: {
    width: horizontalScale(24),
    height: horizontalScale(24),
    borderRadius: horizontalScale(12),
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default FriendsRequestDetailItem;
