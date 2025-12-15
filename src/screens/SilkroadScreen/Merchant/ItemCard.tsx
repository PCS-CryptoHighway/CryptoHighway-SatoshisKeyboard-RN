import React from 'react';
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
import { useAuthStore } from '../../../store/authStore';
import { useTranslation } from 'react-i18next';
import { useDeleteStoreItem } from '../../../hook/silkroad/silkroad.hook';
import { getCurrencySymbol } from '../../../utils/price';
import { formatNumberShort } from '../../../utils/price';
import { CountCircular } from '../../../components/CountCircular';

type ItemCardProps = {
  imageUrl: string;
  itemId: string;
  name: string;
  description: string;
  price: string;
  currency: string;
  id: string;
  sellerId: string;
  quantity?: number;
};

const ItemCard: React.FC<ItemCardProps> = ({
  imageUrl,
  itemId,
  name,
  description,
  price,
  currency,
  id,
  sellerId,
  quantity,
}) => {
  const { theme } = useTheme();
  const currentUserId = useAuthStore(state => state.user?.uid);
  const { t } = useTranslation(undefined, { keyPrefix: 'silkroad.sheet' });
  const { mutateAsync: deleteItemAsync } = useDeleteStoreItem(id);
  const isOwner = currentUserId && currentUserId === sellerId;

  const handleOwnerSheet = () => {
    SheetAPI.open(
      'dialog',
      {
        title: t('deleteListingTitle'),
        message: t('deleteListingDescription'),
        secondary: {
          label: t('deleteListingCancel'),
          onPress: async () => {},
        },
        primary: {
          label: t('deleteListingConfirm'),
          onPress: async () => {
            await deleteItemAsync();
          },
        },
      },
      {
        allowBackdropClose: true,
        snapPoints: ['30%'],
        initialSnapIndex: 0,
      },
    );
  };

  const handleOpenItem = () => {
    if (isOwner) {
      handleOwnerSheet();
      return;
    }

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
      {
        allowBackdropClose: true,
        snapPoints: ['55%', '85%'],
        initialSnapIndex: 0,
      },
    );
  };

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: COLORS.surfaceDark2 }]}
      onPress={handleOpenItem}
    >
      {isOwner ? <View style={styles.ribbon} /> : null}
      <View style={styles.leftContent}>
        <Image source={{ uri: imageUrl }} style={styles.image} />
        <CountCircular count={quantity ?? 1} />
        <View style={styles.textColumn}>
          <Text
            style={[styles.name, { color: theme.colors.onBackground }]}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {name}
          </Text>
          <Text
            style={[styles.description, { color: theme.colors.text.muted2 }]}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {description}
          </Text>
        </View>
      </View>
      <Text style={[styles.price, { color: theme.colors.onBackground }]}>
        {formatNumberShort(price) + ' ' + getCurrencySymbol(currency)}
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
    overflow: 'hidden',
  },
  leftContent: {
    flexDirection: 'row',
    flex: 1,
    flexShrink: 1,
    overflow: 'hidden',
    alignItems: 'center',
  },
  image: {
    height: moderateScale(32),
    width: moderateScale(32),
    marginRight: horizontalScale(10),
    flexShrink: 0,
  },
  textColumn: {
    flex: 1,
    flexShrink: 1,
    marginLeft: horizontalScale(12),
    overflow: 'hidden',
  },
  price: {
    ...TYPOGRAPHY.bodySmall,
    fontFamily: 'DMSans-Medium',
    flexShrink: 0,
    marginLeft: horizontalScale(8),
  },
  ribbon: {
    position: 'absolute',
    top: verticalScale(-15),
    left: -horizontalScale(-15),
    width: horizontalScale(7),
    height: verticalScale(70),
    backgroundColor: COLORS.ribbonRed,
    borderColor: COLORS.ribbonRedDark,
    borderWidth: 2,
    transform: [{ rotate: '45deg' }],
    borderRadius: moderateScale(2),
  },
  name: {
    ...TYPOGRAPHY.bodySmall,
    fontFamily: 'DMSans-Medium',
  },
  description: {
    ...TYPOGRAPHY.caption,
    flexShrink: 1,
  },
});
