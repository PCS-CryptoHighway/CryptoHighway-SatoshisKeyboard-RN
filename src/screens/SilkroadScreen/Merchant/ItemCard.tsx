import React, { Fragment } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { TYPOGRAPHY } from '../../../theme/typography';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { COLORS } from '../../../theme/colors';

type ItemCardProps = {
  image: string;
  name: string;
  description: string;
  amount: string;
  currency: string;
};

const ItemCard: React.FC<ItemCardProps> = ({
  image,
  name,
  description,
  amount,
  currency,
}) => {
  const { theme } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: COLORS.surfaceDark2 }]}>
      <View style={{ flexDirection: 'row' }}>
        <Image source={{ uri: image }} style={styles.image} />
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
        {amount + ' ' + currency}
      </Text>
    </View>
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
