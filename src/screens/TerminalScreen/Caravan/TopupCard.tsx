import {
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { TYPOGRAPHY } from '../../../theme/typography';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import React from 'react';
import GradientText from '../../../components/GradientText';
import { COLORS } from '../../../theme/colors';
import { t } from 'i18next';
import LinearGradient from 'react-native-linear-gradient';
import { formatNumberShort } from '../../../utils/price';

type TopUpCardProps = {
  backgroundImage: React.ReactNode;
  id: string;
  toCurrency: string;
  toAmount: string;
  style?: StyleProp<ViewStyle>;
  priceLabel: string;
  onBuy: () => void;
  disabled?: boolean;
};

const TopUpCard: React.FC<TopUpCardProps> = ({
  id: _id,
  toCurrency,
  toAmount,
  style,
  backgroundImage,
  priceLabel,
  onBuy,
  disabled = false,
}) => {
  const { theme } = useTheme();
  return (
    <View style={[styles.container, style]}>
      <LinearGradient
        colors={['#464646', '#343232']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={[
          StyleSheet.absoluteFillObject,
          { borderRadius: moderateScale(4) },
        ]}
      />
      {backgroundImage}
      <View
        style={[
          styles.topupContainer,
          { backgroundColor: theme.colors.background },
          style,
        ]}
      >
        <Text style={[styles.topupText, { color: theme.colors.onBackground }]}>
          {formatNumberShort(toAmount) + ' ' + toCurrency}
        </Text>
      </View>
      <Text style={[styles.text, { color: theme.colors.onBackground }]}>
        {priceLabel}
      </Text>
      <TouchableOpacity
        style={{
          backgroundColor: theme.colors.surface,
          borderRadius: moderateScale(4),
          opacity: disabled ? 0.6 : 1,
        }}
        onPress={onBuy}
        disabled={disabled}
      >
        <GradientText
          color={[COLORS.primaryDark, COLORS.primary]}
          style={{
            paddingVertical: verticalScale(2),
            paddingHorizontal: horizontalScale(10),
            fontFamily: 'DMSans-Bold',
            fontSize: moderateScale(10),
          }}
        >
          {t('caravan.buy').toUpperCase()}
        </GradientText>
      </TouchableOpacity>
    </View>
  );
};
export default React.memo(TopUpCard);

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    height: verticalScale(105),
    width: horizontalScale(86),
  },
  text: {
    ...TYPOGRAPHY.caption,
    marginTop: verticalScale(11),
    marginBottom: verticalScale(3),
  },
  topupContainer: {
    borderRadius: moderateScale(4),
    paddingVertical: verticalScale(8),
    paddingHorizontal: horizontalScale(4),
    maxWidth: horizontalScale(76),
    minWidth: horizontalScale(64),
    justifyContent: 'center',
    alignItems: 'center',
  },
  topupText: {
    ...TYPOGRAPHY.bodySmall,
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(12),
  },
});
