import React, { useMemo } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

type Props = {
  width: number;
  height: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  style?: ViewStyle;
  children?: React.ReactNode;
  
  borderRadius?: number;
  notchDepth?: number; 
  notchSpread?: number; 
};

export default function TerminalBubble({
  width,
  height,
  fill = '#404040',
  style,
  children,
  borderRadius = 12, 
  notchDepth = 38,    
  notchSpread = 20,   
}: Props) {

  const path = useMemo(() => {
    const cx = width / 2; 
    const curveStart = notchDepth + notchSpread; 

    return `
      M 0 ${borderRadius}
      Q 0 0 ${borderRadius} 0
      L ${width - borderRadius} 0
      Q ${width} 0 ${width} ${borderRadius}
      L ${width} ${height - borderRadius}
      Q ${width} ${height} ${width - borderRadius} ${height}
      L ${cx + curveStart} ${height}
      C ${cx + (notchDepth * 0.5) + notchSpread} ${height} ${cx + (notchDepth * 0.8)} ${height - notchDepth} ${cx} ${height - notchDepth}
      C ${cx - (notchDepth * 0.8)} ${height - notchDepth} ${cx - (notchDepth * 0.5) - notchSpread} ${height} ${cx - curveStart} ${height}
      L ${borderRadius} ${height}
      Q 0 ${height} 0 ${height - borderRadius}
      Z
    `;
  }, [width, height, borderRadius, notchDepth, notchSpread]);

  return (
    <View style={[{ width, height }, style]}>
      <Svg width={width} height={height}>
        <Path d={path} fill={fill} />
      </Svg>

      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    position: 'absolute',
    inset: 0,
    alignItems: 'center',
  },
});