import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import React from 'react';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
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
  const r = useRenk();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: r('kart', K.surfaceDark),
          borderBottomColor: r('cizgi', K.surfaceDark4),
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

      <Text
        style={[
          styles.tradeText,
          {
            color: r('metin', K.white2),
          },
        ]}
      >
        {`${tradeText} x${quantity}`}
      </Text>

      <Text
        style={[
          styles.priceText,
          {
            color: r('metin', K.white2),
          },
        ]}
      >
        {price}
      </Text>

      <TouchableOpacity onPress={onClose} style={styles.closeButton}>
        <RightCircle
          color={r('metin', K.white2)}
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
    paddingHorizontal: horizontalScale(8),
    borderRadius: moderateScale(4),
    borderBottomWidth: 1,
  },
  image: {
    width: horizontalScale(30),
    height: horizontalScale(30),
  },
  tradeText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(16),
    marginLeft: horizontalScale(16),
    flex: 1,
  },
  priceText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(16),
    marginRight: horizontalScale(8),
  },
  closeButton: {
    padding: horizontalScale(4),
  },
});

export default TradeItem;
