import { View, Text, StyleSheet, Image } from 'react-native';
import React from 'react';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

interface InventoryItemProps {
  imageName: string;
  title: string;
  description: string;
}

const InventoryItem: React.FC<InventoryItemProps> = ({
  imageName,
  title,
  description,
}) => {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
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
              color: theme.colors.text.muted2,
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
    paddingHorizontal: horizontalScale(26),
    paddingVertical: verticalScale(8),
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
    width: horizontalScale(27),
    height: horizontalScale(30),
  },
  textContainer: {
    flex: 1,
    marginLeft: horizontalScale(12),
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

export default InventoryItem;

