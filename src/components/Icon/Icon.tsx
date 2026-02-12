import React from 'react';
import { Image, ImageStyle, StyleProp } from 'react-native';
import { SvgIconMap, PngIconMap, IconName, isSvgIcon } from './iconRegistry';
import { moderateScale } from '../../utils/metrics';

export type IconProps = {
  name: IconName;
  size?: number;
  width?: number;
  height?: number;
  color?: string;
  fill?: string;
  stroke?: string;
  style?: StyleProp<ImageStyle>;
};

/**
 * Unified Icon component - supports both SVG and PNG icons
 *
 * @example
 * <Icon name="swap" size={24} /> // PNG icon
 * <Icon name="warning" size={24} color="#00E6CF" /> // SVG icon with color
 */
export const Icon: React.FC<IconProps> = ({
  name,
  size,
  width,
  height,
  color,
  fill,
  stroke,
  style,
}) => {
  // size prop overrides width/height
  const finalWidth = size
    ? moderateScale(size)
    : width
    ? moderateScale(width)
    : moderateScale(24);
  const finalHeight = size
    ? moderateScale(size)
    : height
    ? moderateScale(height)
    : moderateScale(24);

  // Check if it's an SVG icon
  if (isSvgIcon(name)) {
    const SvgComponent = SvgIconMap[name];

    if (!SvgComponent) {
      console.warn(`SVG Icon "${name}" not found in SvgIconMap`);
      return null;
    }

    // color prop sets both fill and stroke for convenience
    const finalFill = fill ?? color;
    const finalStroke = stroke ?? color;

    return (
      <SvgComponent
        width={finalWidth}
        height={finalHeight}
        fill={finalFill}
        stroke={finalStroke}
        color={color}
        style={style}
      />
    );
  }

  // It's a PNG icon
  const pngSource = PngIconMap[name as keyof typeof PngIconMap];

  if (!pngSource) {
    console.warn(`PNG Icon "${name}" not found in PngIconMap`);
    return null;
  }

  return (
    <Image
      source={pngSource}
      style={[
        {
          width: finalWidth,
          height: finalHeight,
        },
        style,
      ]}
      resizeMode="contain"
    />
  );
};

export default Icon;
