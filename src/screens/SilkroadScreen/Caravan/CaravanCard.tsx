import {
  Image,
  ImageBackground,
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

type CaravanCardProps = {
  from: React.ReactNode;
  backgroundImage: any;
  amount: string;
  amountCurrency: string;
  style?: StyleProp<ViewStyle>;
};

const CaravanCard: React.FC<CaravanCardProps> = ({
  from,
  amount,
  amountCurrency,
  style,
  backgroundImage,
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
      <Image
        source={backgroundImage}
        style={[StyleSheet.absoluteFillObject, { top: 6, left: 3 }]}
        resizeMode="contain"
      />
      {from}
      <Text style={[styles.text, { color: theme.colors.onBackground }]}>
        {amount + amountCurrency}
      </Text>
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
export default React.memo(CaravanCard);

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
});
