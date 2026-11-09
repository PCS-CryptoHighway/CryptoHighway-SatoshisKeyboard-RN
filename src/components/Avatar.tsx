import {
  StyleSheet,
  Image,
  StyleProp,
  ViewStyle,
  Pressable,
  ImageSourcePropType,
} from 'react-native';
import React from 'react';
import { useProfile } from '../hook/profile/profile.hook';
import { dokunmaPayi } from '../utils/metrics';

type AvatarProps = {
  /** Avatar source - eğer verilmezse useProfile'dan alınır */
  avatar?: ImageSourcePropType;
  /** Avatar boyutu (varsayılan: 40) */
  size?: number;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
};

const DEFAULT_AVATAR = require('../assets/images/human-avatar.png');

const Avatar: React.FC<AvatarProps> = ({
  avatar,
  size = 40,
  style,
  onPress,
}) => {
  const { data: profile } = useProfile();

  const avatarSource = React.useMemo(() => {
    if (avatar) return avatar;
    if (profile?.avatarUrl) return { uri: profile.avatarUrl };
    return DEFAULT_AVATAR;
  }, [avatar, profile?.avatarUrl]);

  return (
    <Pressable
      hitSlop={dokunmaPayi(size, size)}
      style={[styles.avatarWrapper, style]}
      onPress={onPress}
      disabled={!onPress}
    >
      <Image
        source={avatarSource}
        style={[
          styles.avatar,
          {
            height: size,
            width: size,
            borderRadius: size / 2,
            backgroundColor: '#2A2A2A', // COLORS.surfaceDark3 hardcoded or import if possible. Let's use hex for safety or import.
          },
        ]}
      />
    </Pressable>
  );
};

export default Avatar;

const styles = StyleSheet.create({
  avatarWrapper: {},
  avatar: {
    resizeMode: 'cover',
  },
});
