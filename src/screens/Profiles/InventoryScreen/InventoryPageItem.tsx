import { View, Text, StyleSheet, Image } from 'react-native';
import React from 'react';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

interface InventoryPageItemProps {
  imageName: string;
  quantity: number;
  title: string;
  description: string;
}

const InventoryPageItem: React.FC<InventoryPageItemProps> = ({
  imageName,
  quantity,
  title,
  description,
}) => {
  const r = useRenk();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: r('kart', K.surfaceDark),
        },
      ]}
    >
      <View style={[styles.imageContainer]}>
        <Image
          source={{ uri: imageName }}
          style={styles.image}
          resizeMode="contain"
        />
      </View>

      <View style={styles.textContainer}>
        <Text
          style={[
            styles.title,
            {
              color: r('metin', K.white2),
            },
          ]}
        >
          {`${title} ${quantity}x`}
        </Text>
        <Text
          style={[
            styles.description,
            {
              color: r('metin', K.white2),
            },
          ]}
        >
          {description}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(14),
    paddingVertical: verticalScale(10),
    borderRadius: moderateScale(4),
    marginBottom: verticalScale(8),
  },
  imageContainer: {
    width: horizontalScale(30),
    height: horizontalScale(30),
    borderRadius: moderateScale(4),
    justifyContent: 'center',
    alignItems: 'center',
    padding: moderateScale(2),
  },
  image: {
    width: horizontalScale(30),
    height: horizontalScale(30),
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
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(16),
  },
  textContainer: {
    flex: 1,
    marginLeft: horizontalScale(16),
  },
  title: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(14),
  },
  description: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    marginTop: verticalScale(2),
  },
});

export default InventoryPageItem;
