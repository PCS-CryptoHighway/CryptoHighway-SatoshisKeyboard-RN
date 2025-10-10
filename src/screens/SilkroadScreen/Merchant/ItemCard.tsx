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
import { SheetAPI } from '../../../store/sheetStore';
import PopUpContent from '../Pop-up/PopUpContent';

type ItemCardProps = {
  imageUrl: string;
  itemId: string;
  name: string;
  description: string;
  price: string;
  currency: string;
  id: string;
};

const ItemCard: React.FC<ItemCardProps> = ({
  imageUrl,
  itemId,
  name,
  description,
  price,
  currency,
  id,
}) => {
  const { theme } = useTheme();
  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: COLORS.surfaceDark2 }]}
      onPress={() => {
        SheetAPI.open(
          'custom',
          {
            render: () => {
              return (
                <PopUpContent
                  item={{
                    name,
                    description,
                    price,
                    currency,
                    imageUrl,
                    id,
                    itemId,
                  }}
                />
              );
            },
          },
          { allowBackdropClose: true },
        );
      }}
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
