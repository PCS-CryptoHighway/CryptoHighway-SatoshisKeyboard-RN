import React from 'react';
import Svg, {
  Defs,
  LinearGradient,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider'; // Theme hook'unu kendi yoluna göre ayarla
import { moderateScale } from '../../utils/metrics';
import { formatNumberShort } from '../../utils/price';

type ComboTextProps = {
  value: number;
};

const ComboText: React.FC<ComboTextProps> = ({ value }) => {
  const { theme } = useTheme();

  const fontSize = moderateScale(8);
  const strokeWidth = 0.3;

  const width = moderateScale(40);
  const height = moderateScale(16);

  return (
    <Svg height={height} width={width}>
      <Defs>
        <LinearGradient id="comboGrad" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#FF8904" stopOpacity="1" />
          <Stop offset="0.5" stopColor="#FFB900" stopOpacity="1" />
          <Stop offset="1" stopColor="#FF8904" stopOpacity="1" />
        </LinearGradient>
      </Defs>
      <SvgText
        fill="url(#comboGrad)"
        stroke={theme.colors.primary}
        strokeWidth={strokeWidth}
        fontSize={fontSize}
        fontFamily="DMSans-Bold"
        fontWeight="bold"
        x="50%"
        y="80%"
        textAnchor="middle"
      >
        {formatNumberShort(value) + 'X'}
      </SvgText>
    </Svg>
  );
};

export default ComboText;
