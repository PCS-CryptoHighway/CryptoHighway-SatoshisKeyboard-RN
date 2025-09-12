import {
  StyleSheet,
  Image,
  StyleProp,
  ViewStyle,
  Pressable,
} from 'react-native';
import React from 'react';

type AvatarProps = {
  avatar: any;
  size: number;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
};

const Avatar: React.FC<AvatarProps> = ({ avatar, size, style, onPress }) => {
  return (
    <Pressable style={[styles.avatarWrapper, style]} onPress={onPress}>
      <Image
        source={avatar}
        style={[
          styles.avatar,
          { height: size, width: size, borderRadius: size },
        ]}
      />
    </Pressable>
  );
};

export default Avatar;

const styles = StyleSheet.create({
  avatarWrapper: {},
  avatar: {},
});
