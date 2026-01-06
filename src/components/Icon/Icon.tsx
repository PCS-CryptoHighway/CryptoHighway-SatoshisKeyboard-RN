import React from 'react';
import { IconMap, IconName } from './iconRegistry';
import { moderateScale } from '../../utils/metrics';

export type IconProps = {
  name: IconName;
  size?: number;
  width?: number;
  height?: number;
  color?: string;
  fill?: string;
  stroke?: string;
};

/**
 * Unified Icon component
 *
 * @example
 * <Icon name="swap" size={24} color="#00E6CF" />
 * <Icon name="warning" width={32} height={32} color="red" />
 */
export const Icon: React.FC<IconProps> = ({
  name,
  size,
  width,
  height,
  color,
  fill,
  stroke,
}) => {
  const IconComponent = IconMap[name];

  if (!IconComponent) {
    console.warn(`Icon "${name}" not found in IconMap`);
    return null;
  }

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

  // color prop sets both fill and stroke for convenience
  const finalFill = fill ?? color;
  const finalStroke = stroke ?? color;

  return (
    <IconComponent
      width={finalWidth}
      height={finalHeight}
      fill={finalFill}
      stroke={finalStroke}
      color={color}
    />
  );
};

export default Icon;
