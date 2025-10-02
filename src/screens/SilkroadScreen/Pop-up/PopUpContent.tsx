import { Image, StyleSheet, Text, TextInput, View } from 'react-native';
import React, { useEffect, useRef, useState } from 'react';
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
import { IStoreItem } from '../../../services/store-item/storeItem.types';
import {
  useBidStoreItem,
  useBuyStoreItem,
} from '../../../hook/silkroad/silkroad.hook';

type PopUpContentProps = { item: IStoreItem };

const PopUpContent: React.FC<PopUpContentProps> = ({ item }) => {
  const { theme } = useTheme();
  const { t } = useTranslation(undefined, { keyPrefix: 'silkroad.popup' });
  const [isBidMode, setIsBidMode] = useState(false);
  const [bidText, setBidText] = useState('');
  const inputRef = useRef<TextInput>(null);
  const { mutateAsync: bidStoreItemAsync, isPending: isBidPending } =
    useBidStoreItem(item.id);
  const { mutateAsync: buyStoreItemAsync, isPending: isBuyPending } =
    useBuyStoreItem(item.id);

  useEffect(() => {
    if (isBidMode) {
      const id = setTimeout(() => inputRef.current?.focus(), 50);
      return () => clearTimeout(id);
    }
  }, [isBidMode]);

  const handleBidToggle = () => {
    setIsBidMode(true);
  };

  const handleSubmitBid = async () => {
    console.log('handleSubmitBid');
    await bidStoreItemAsync(bidText);
    setIsBidMode(false);
    setBidText('');
  };

  const handleBuy = async () => {
    console.log('handleBuy');
    await buyStoreItemAsync();
  };

  const isPending = isBidPending || isBuyPending;

  return (
    <View style={styles.container}>
      <Spacer height={verticalScale(12)} />
      <Image source={{ uri: item.imageUrl }} style={styles.image} />
      <Spacer height={verticalScale(8)} />
      <View style={styles.titleContainer}>
        <Text style={[styles.title, { color: theme.colors.onBackground }]}>
          {item.name}
        </Text>
        <Text style={[styles.price, { color: theme.colors.onBackground }]}>
          {item.price} {item.currency}
        </Text>
      </View>
      <Spacer height={verticalScale(8)} />
      <Text style={[styles.description, { color: theme.colors.onBackground }]}>
        {item.description}
      </Text>
      <Spacer height={verticalScale(24)} />

      <View style={styles.actionsRow}>
        {/* Sol taraf: buton <-> input swap */}
        <View style={styles.leftColumn}>
          {isBidMode ? (
            <TextInput
              ref={inputRef}
              value={bidText}
              onChangeText={setBidText}
              style={[
                styles.input,
                {
                  color: theme.colors.onSurface,
                  backgroundColor: theme.colors.surface,
                },
              ]}
              keyboardType="numeric"
              returnKeyType="done"
              onSubmitEditing={handleSubmitBid}
              cursorColor={theme.colors.onBackground}
            />
          ) : (
            <Button
              color={[theme.colors.surface, theme.colors.onSurface]}
              label={t('bid') /* "BID/ASK" */}
              onPress={handleBidToggle}
              style={[styles.button, styles.buttonText]}
              loading={isPending}
            />
          )}
        </View>

        {/* Sağ taraf: BUY <-> BID/ASK */}
        <Button
          color={[theme.colors.surface, theme.colors.onSurface]}
          label={isBidMode ? t('bid') : t('buy')}
          onPress={isBidMode ? handleSubmitBid : handleBuy}
          style={[styles.button, styles.buttonText]}
          disabled={isBidMode && !bidText} // input boşsa disable edebilirsin (opsiyonel)
          loading={isPending}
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
  container: { justifyContent: 'center', alignItems: 'center' },
  titleContainer: {
    flexDirection: 'row',
    gap: horizontalScale(12),
    alignItems: 'center',
  },
  image: { height: verticalScale(75), width: horizontalScale(70) },
  title: { ...TYPOGRAPHY.body, fontFamily: 'DMSans-Bold' },
  price: { ...TYPOGRAPHY.bodySmall },
  description: { ...TYPOGRAPHY.caption },
  actionsRow: {
    flexDirection: 'row',
    gap: horizontalScale(10),
    alignItems: 'flex-start',
  },
  leftColumn: { width: horizontalScale(110) },
  button: { height: verticalScale(40), width: horizontalScale(110) },
  buttonText: { fontSize: moderateScale(14), fontFamily: 'DMSans-Bold' },
  input: {
    height: verticalScale(40),
    borderRadius: moderateScale(8),
    paddingHorizontal: horizontalScale(10),
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(14),
    lineHeight: moderateScale(14),
  },
  info: {
    position: 'absolute',
    top: verticalScale(12),
    right: horizontalScale(12),
  },
});
