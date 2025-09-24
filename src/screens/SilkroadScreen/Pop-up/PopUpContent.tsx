import { Image, StyleSheet, Text, View } from 'react-native';
import React, { Fragment } from 'react';
import { ItemCardView } from '../Merchant/ItemList';
import { TYPOGRAPHY } from '../../../theme/typography';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import Spacer from '../../../components/Spacer';
import { Button } from '../../../components/Button';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { useTranslation } from 'react-i18next';
import Info from '../../../assets/icons/info.svg';

type PopUpContentProps = {
  item: ItemCardView;
};

const PopUpContent: React.FC<PopUpContentProps> = ({ item }) => {
  const { theme } = useTheme();
  const { t } = useTranslation(undefined, { keyPrefix: 'silkroad.popup' });
  return (
    <View style={styles.container}>
      <Spacer height={verticalScale(12)} />
      <Image source={{ uri: item.image }} style={styles.image} />
      <Spacer height={verticalScale(8)} />
      <View style={styles.titleContainer}>
        <Text style={[styles.title, { color: theme.colors.onBackground }]}>
          {item.name}
        </Text>
        <Text style={[styles.price, { color: theme.colors.onBackground }]}>
          {item.amount} {item.currency}
        </Text>
      </View>
      <Spacer height={verticalScale(8)} />
      <Text style={[styles.description, { color: theme.colors.onBackground }]}>
        {item.description}
      </Text>
      <Spacer height={verticalScale(24)} />
      <View style={styles.buttonContainer}>
        <Button
          color={[theme.colors.surface, theme.colors.onSurface]}
          label={t('bid')}
          onPress={() => {}}
          style={[styles.button, styles.buttonText]}
        />
        <Button
          color={[theme.colors.surface, theme.colors.onSurface]}
          label={t('buy')}
          onPress={() => {}}
          style={[styles.button, styles.buttonText]}
        />
      </View>
      <Info
        height={verticalScale(16)}
        width={verticalScale(16)}
        color={theme.colors.text.muted2}
        onPress={() => {}}
        style={styles.info}
      />
    </View>
  );
};

export default PopUpContent;

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleContainer: {
    flexDirection: 'row',
    gap: horizontalScale(12),
    alignItems: 'center',
  },
  image: {
    height: verticalScale(75),
    width: horizontalScale(70),
  },
  title: {
    ...TYPOGRAPHY.body,
    fontFamily: 'DMSans-Bold',
  },
  price: {
    ...TYPOGRAPHY.bodySmall,
  },
  description: {
    ...TYPOGRAPHY.caption,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: horizontalScale(10),
  },
  button: {
    height: verticalScale(40),
    width: horizontalScale(110),
  },
  buttonText: {
    fontSize: moderateScale(14),
    fontFamily: 'DMSans-Bold',
  },
  info: {
    position: 'absolute',
    top: verticalScale(12),
    right: horizontalScale(12),
  },
});
