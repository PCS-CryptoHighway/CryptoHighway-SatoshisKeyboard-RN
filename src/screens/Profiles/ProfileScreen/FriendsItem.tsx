import { View, Text, StyleSheet, Image } from 'react-native';
import React from 'react';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

interface FriendsItemProps {
  username: string;
  avatar?: string;
}

const FriendsItem: React.FC<FriendsItemProps> = ({
  username,
  avatar = 'human_1',
}) => {
  const r = useRenk();

  return (
    <View style={styles.container}>
      <Image
        source={
          typeof avatar === 'string' && avatar.startsWith('http')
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
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: horizontalScale(26),
    paddingVertical: verticalScale(8),
    gap: horizontalScale(4),
  },
  avatar: {
    width: horizontalScale(32),
    height: horizontalScale(32),
    borderRadius: horizontalScale(16),
  },
  username: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(14),
    marginLeft: horizontalScale(8),
  },
});

export default FriendsItem;
