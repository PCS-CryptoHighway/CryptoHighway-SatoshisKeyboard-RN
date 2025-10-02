import { Image, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { horizontalScale, verticalScale } from '../../../utils/metrics';
import { IMAGES } from '../../../constants/images';

type TopUpBackgroundImageProps = {
  type: 'PCS' | 'USD';
};

const TopUpBackgroundImage: React.FC<TopUpBackgroundImageProps> = ({
  type,
}) => {
  return type === 'PCS' ? (
    <Image
      source={IMAGES.pcs_logo}
      style={[StyleSheet.absoluteFillObject, styles.pcs]}
      resizeMode="contain"
    />
  ) : (
    <Image source={IMAGES.usd_logo} style={[styles.usd]} />
  );
};

export default TopUpBackgroundImage;

const styles = StyleSheet.create({
  usd: {
    position: 'absolute',
    width: horizontalScale(57),
    height: verticalScale(91),
    top: '50%',
    left: '50%',
    transform: [
      { translateX: -horizontalScale(57) / 2 },
      { translateY: -verticalScale(91) / 2 },
    ],
  },
  pcs: { top: 6, left: 3 },
});
