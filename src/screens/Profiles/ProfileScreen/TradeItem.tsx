import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import React from 'react';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import RightCircle from '../../../assets/icons/right-circle.svg';

interface TradeItemProps {
  imageName?: string;
  tradeText: string;
  quantity: number;
  price?: string;
  onClose?: () => void;
}

const TradeItem: React.FC<TradeItemProps> = ({
  imageName = 'bodies_circle',
  tradeText,
  quantity,
  price = '5000 USD',
  onClose,
}) => {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderBottomColor: theme.colors.surfaceVariant,
        },
      ]}
    >
      <Image
        source={
          imageName && imageName.startsWith('http')
            ? { uri: imageName }
            : require('../../../assets/images/box.png')
        }
        style={styles.image}
      />

      <View
        style={[
          styles.quantityBadge,
          {
            backgroundColor: theme.colors.text.muted2,
          },
        ]}
      >
        <Text
          style={[
            styles.quantityText,
            {
              color: theme.colors.onBackground,
            },
          ]}
        >
          {quantity}
        </Text>
      </View>

      <Text
        style={[
          styles.tradeText,
          {
            color: theme.colors.onBackground,
          },
        ]}
      >
        {tradeText}
      </Text>

      <Text
        style={[
          styles.priceText,
          {
            color: theme.colors.onBackground,
          },
        ]}
      >
        {price}
      </Text>

      <TouchableOpacity onPress={onClose} style={styles.closeButton}>
        <RightCircle
          color={theme.colors.onBackground}
          width={horizontalScale(16)}
          height={horizontalScale(16)}
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(10),
    paddingHorizontal: horizontalScale(4),
    borderRadius: moderateScale(4),
    borderBottomWidth: 1,
    marginHorizontal: horizontalScale(16),
  },
  image: {
    width: horizontalScale(30),
    height: horizontalScale(30),
    borderRadius: moderateScale(15),
    marginLeft: horizontalScale(8),
  },
  quantityBadge: {
    width: horizontalScale(30),
    height: horizontalScale(30),
    borderRadius: horizontalScale(15),
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: horizontalScale(16),
  },
  quantityText: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(16),
  },
  tradeText: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(16),
    marginLeft: horizontalScale(16),
    flex: 1,
  },
  priceText: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(16),
    marginRight: horizontalScale(8),
  },
  closeButton: {
    padding: horizontalScale(4),
  },
});

export default TradeItem;
