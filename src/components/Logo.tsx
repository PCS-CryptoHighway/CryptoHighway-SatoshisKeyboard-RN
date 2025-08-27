import { Image, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { IMAGES } from '../constants/images';
import React from 'react';

type LogoProps = {
  size: number;
  style: StyleProp<ViewStyle>;
};

const Logo: React.FC<LogoProps> = ({ size, style }) => {
  return (
    <View style={[styles.logoContainer, style]}>
      <Image
        style={[styles.logo, { height: size, width: size }]}
        source={IMAGES.logo}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  logoContainer: {},
  logo: {},
});

export default React.memo(Logo);
