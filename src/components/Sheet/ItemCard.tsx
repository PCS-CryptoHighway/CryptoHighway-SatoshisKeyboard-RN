import React from 'react';
import { Text, View, StyleSheet, Pressable } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { COLORS } from '../../theme/colors';
import { IUserItem } from '../../services/inventory/inventory.types';
import { EsyaGorseli } from '../../sk/esya/yerelIkon';

type ItemCardProps = {
  item: IUserItem;
  onPress?: () => void;
};

export const ItemCard: React.FC<ItemCardProps> = ({ item, onPress }) => {
  const { theme } = useTheme();

  const content = (
    <View style={[styles.itemCard, { backgroundColor: COLORS.surface2Active }]}>
      {/* X204: iOS ItemIcon sırası — bilinen itemCode yerel SVG · adres · yoksa item-default (boş görsel çizilmez). */}
      <EsyaGorseli
        testID="item-card-gorsel"
        itemCode={item.itemCode}
        imageUrl={item.imageUrl}
        boy={moderateScale(30)}
        style={styles.itemImage}
      />
      <View style={styles.itemContent}>
        <Text style={[styles.itemName, { color: theme.colors.onBackground }]}>
          {`${item.name} ${item.availableQuantity}x`}
        </Text>
        <Text
          style={[styles.itemDescription, { color: theme.colors.text.muted2 }]}
          numberOfLines={1}
        >
          {item.description}
        </Text>
      </View>
    </View>
  );

  if (onPress) {
    return <Pressable onPress={onPress}>{content}</Pressable>;
  }

  return content;
};

const styles = StyleSheet.create({
  itemCard: {
    width: '100%',
    height: verticalScale(50),
    borderRadius: moderateScale(4),
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(6),
  },
  itemImage: {
    width: moderateScale(30),
    height: moderateScale(30),
    borderRadius: moderateScale(4),
  },
  itemContent: {
    flex: 1,
    marginLeft: horizontalScale(12),
  },
  itemName: {
    fontSize: moderateScale(14),
    fontFamily: 'Inter-Medium',
    marginBottom: verticalScale(2),
  },
  itemDescription: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Regular',
  },
});
