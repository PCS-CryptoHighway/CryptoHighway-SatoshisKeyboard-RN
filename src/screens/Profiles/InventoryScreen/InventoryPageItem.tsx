import { View, Text, StyleSheet, Image } from 'react-native';
import React from 'react';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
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
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
        },
      ]}
    >
      <View
        style={[
          styles.imageContainer,
          {
            backgroundColor: theme.colors.background,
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
          resizeMode="contain"
        />
      </View>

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

      <View style={styles.textContainer}>
        <Text
          style={[
            styles.title,
            {
              color: theme.colors.onBackground,
            },
          ]}
        >
          {title}
        </Text>
        <Text
          style={[
            styles.description,
            {
              color: theme.colors.onBackground,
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
    marginHorizontal: horizontalScale(16),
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
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(16),
  },
  textContainer: {
    flex: 1,
    marginLeft: horizontalScale(16),
  },
  title: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(14),
  },
  description: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(12),
    marginTop: verticalScale(2),
  },
});

export default InventoryPageItem;




