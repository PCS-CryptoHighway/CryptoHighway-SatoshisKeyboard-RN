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
import React, { useEffect, useState } from 'react';
import GradientText from '../../../components/GradientText';
import { COLORS } from '../../../theme/colors';
import { t } from 'i18next';
import LinearGradient from 'react-native-linear-gradient';

type ItemCardProps = {
  id: string;
  name: string;
  imageUrl: string;
  endsAt: string;
  style?: StyleProp<ViewStyle>;
  priceLabel: string;
  onBuy: () => void;
  disabled?: boolean;
};

const ItemCard: React.FC<ItemCardProps> = ({
  style,
  name,
  id: _id,
  imageUrl,
  endsAt,
  priceLabel,
  onBuy,
  disabled = false,
}) => {
  const { theme } = useTheme();
  const [timeLeft, setTimeLeft] = useState<string>('00:00');

  useEffect(() => {
    const calculateTimeLeft = () => {
      try {
        const endDate = new Date(endsAt);
        const now = new Date();
        const diff = endDate.getTime() - now.getTime();

        if (diff <= 0) {
          setTimeLeft('00:00');
          return;
        }

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor(
          (diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
        );

        if (days > 0) {
          setTimeLeft(`${days}d ${hours}h`);
        } else {
          setTimeLeft(`${hours}h`);
        }
      } catch (error) {
        setTimeLeft('00:00');
      }
    };

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(interval);
  }, [endsAt]);

  return (
    <View style={[styles.container, style]}>
      <Text style={[styles.timerText, { color: theme.colors.text.muted2 }]}>
        {timeLeft}
      </Text>
      <LinearGradient
        colors={['#464646', '#343232']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={[
          StyleSheet.absoluteFillObject,
          { borderRadius: moderateScale(4) },
        ]}
      />
      <View
        style={[
          styles.nameContainer,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <Image
          source={{ uri: imageUrl }}
          style={styles.itemImage}
          resizeMode="contain"
        />
        <Text style={[styles.nameText, { color: theme.colors.onBackground }]}>
          {name}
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
export default React.memo(ItemCard);

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    height: verticalScale(105),
    width: horizontalScale(86),
    position: 'relative',
  },
  timerText: {
    position: 'absolute',
    top: verticalScale(2),
    right: horizontalScale(3),
    fontSize: moderateScale(6),
    fontFamily: 'DMSans-SemiBold',
    zIndex: 10,
  },
  text: {
    ...TYPOGRAPHY.caption,
    marginTop: verticalScale(11),
    marginBottom: verticalScale(3),
  },
  nameContainer: {
    width: horizontalScale(64),
    height: verticalScale(36),
    borderRadius: moderateScale(4),
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  itemImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
    opacity: 0.3,
  },
  nameText: {
    fontSize: moderateScale(10),
    fontFamily: 'DMSans-Medium',
    zIndex: 1,
    textAlign: 'center',
  },
});
