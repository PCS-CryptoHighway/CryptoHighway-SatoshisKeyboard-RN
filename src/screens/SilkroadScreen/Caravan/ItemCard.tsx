import {
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
  Image,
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
import { IMAGES } from '../../../constants/images';
import Spacer from '../../../components/Spacer';

type ItemCardProps = {
  id: string;
  name: string;
  image: any;
  fiatAmount: string;
  fiatCurrency: string;
  style?: StyleProp<ViewStyle>;
};

const ItemCard: React.FC<ItemCardProps> = ({
  fiatAmount,
  fiatCurrency,
  style,
  name,
  id,
  image,
}) => {
  const { theme } = useTheme();
  console.log('ItemCard Render ', id);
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
      <Spacer height={verticalScale(3)} />
      <Image source={image} style={styles.image} />
      <Spacer height={verticalScale(3)} />
      <Text style={[styles.name, { color: theme.colors.onBackground }]}>
        {name}
      </Text>
      <Spacer height={verticalScale(3)} />
      <Text style={[styles.text, { color: theme.colors.onBackground }]}>
        {fiatAmount + ' ' + fiatCurrency}
      </Text>
      <Spacer height={verticalScale(3)} />
      <TouchableOpacity
        style={{
          backgroundColor: theme.colors.surface,
          borderRadius: moderateScale(4),
        }}
        onPress={() => {}}
      >
        <GradientText
          colors={[COLORS.primaryDark, COLORS.primary]}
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
export default React.memo(ItemCard);

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    height: verticalScale(118),
    width: horizontalScale(86),
  },
  text: {
    ...TYPOGRAPHY.caption,
  },
  name: {
    ...TYPOGRAPHY.caption,
    fontFamily: 'DMSans-Medium',
  },
  image: {
    width: horizontalScale(50),
    height: verticalScale(50),
  },
});
