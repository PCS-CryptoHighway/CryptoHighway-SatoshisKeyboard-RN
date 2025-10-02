import React, { Fragment } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { TYPOGRAPHY } from '../../../theme/typography';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { COLORS } from '../../../theme/colors';
import { usePopupStore } from '../../../store/popupStore';

type ItemCardProps = {
  imageUrl: string;
  name: string;
  description: string;
  price: string;
  currency: string;
  id: string;
};

const ItemCard: React.FC<ItemCardProps> = ({
  imageUrl,
  name,
  description,
  price,
  currency,
  id,
}) => {
  const { theme } = useTheme();
  const { setItem } = usePopupStore();
  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: COLORS.surfaceDark2 }]}
      onPress={() =>
        setItem({ name, description, price, currency, imageUrl, id })
      }
    >
      <View style={{ flexDirection: 'row' }}>
        <Image source={{ uri: imageUrl }} style={styles.image} />
        <View>
          <Text style={[styles.name, { color: theme.colors.onBackground }]}>
            {name}
          </Text>
          <Text
            style={[styles.description, { color: theme.colors.text.muted2 }]}
          >
            {description}
          </Text>
        </View>
      </View>
      <Text style={[styles.name, { color: theme.colors.onBackground }]}>
        {price + ' ' + currency}
      </Text>
    </TouchableOpacity>
  );
};

export default React.memo(ItemCard);

const styles = StyleSheet.create({
  container: {
    paddingVertical: verticalScale(16),
    paddingHorizontal: horizontalScale(16),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: moderateScale(4),
    width: '100%',
  },
  image: {
    height: moderateScale(32),
    width: moderateScale(32),
    marginRight: horizontalScale(10),
  },
  name: {
    ...TYPOGRAPHY.bodySmall,
    fontFamily: 'DMSans-Medium',
  },
  description: {
    ...TYPOGRAPHY.caption,
  },
});
