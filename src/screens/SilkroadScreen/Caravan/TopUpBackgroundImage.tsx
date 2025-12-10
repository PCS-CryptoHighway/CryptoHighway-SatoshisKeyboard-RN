import { Image, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { horizontalScale, verticalScale } from '../../../utils/metrics';
import { IMAGES } from '../../../constants/images';

type TopUpBackgroundImageProps = {
  type: 'GOLD' | 'USD';
};

const TopUpBackgroundImage: React.FC<TopUpBackgroundImageProps> = ({
  type,
}) => {
  if (type === 'GOLD') {
    return (
      <Image source={IMAGES.gold} style={[styles.gold]} resizeMode="contain" />
    );
  }
  return <Image source={IMAGES.usd_logo} style={[styles.usd]} />;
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
  gold: {
    position: 'absolute',
    width: horizontalScale(120),
    height: verticalScale(120),
    opacity: 0.3,
  },
});
