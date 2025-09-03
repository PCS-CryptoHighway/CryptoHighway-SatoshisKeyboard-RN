import React from 'react';
import { View } from 'react-native';
import Svg, { Defs, Mask, Rect, Circle } from 'react-native-svg';

type BubbleCardProps = {
  width: number;
  height: number;
  radius?: number;
  notchRadius?: number;
  fill?: string;
  children?: React.ReactNode;
};

/**
 * Alt-ortada dairesel OYUK (notch) bulunan, köşeleri yuvarlak kart.
 * İçeriği absolute olarak üstüne yerleştirir.
 */
const BubbleCard: React.FC<BubbleCardProps> = ({
  width,
  height,
  radius = 16,
  notchRadius = 24,
  fill = 'rgba(33,33,33,0.96)',
  children,
}) => {
  return (
    <View style={{ width, height }}>
      <Svg width={width} height={height}>
        <Defs>
          <Mask id="mask">
            {/* kartın tamamını beyaz (görünür) boya */}
            <Rect
              x={0}
              y={0}
              width={width}
              height={height}
              rx={radius}
              ry={radius}
              fill="#fff"
            />
            {/* alt merkezde siyah daire: MASKE deliği (görünmez) */}
            <Circle cx={width / 2} cy={height} r={notchRadius} fill="#000" />
          </Mask>
        </Defs>
        <Rect
          x={0}
          y={0}
          width={width}
          height={height}
          rx={radius}
          ry={radius}
          fill={fill}
          mask="url(#mask)"
        />
      </Svg>

      {/* içerik katmanı */}
      <View style={{ position: 'absolute', inset: 0 }}>{children}</View>
    </View>
  );
};

export default BubbleCard;
