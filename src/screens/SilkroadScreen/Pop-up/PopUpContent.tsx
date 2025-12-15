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
import { IMAGES } from '../../../constants/images';
import { NoteField } from '../../../components/NoteField';
import { COLORS } from '../../../theme/colors';
import { SheetAPI, useSheetStore } from '../../../store/sheetStore';
import { usePopupStore } from '../../../store/popupStore';
import { useWallet } from '../../../hook/profile/profile.hook';
import { AppError } from '../../../utils/error';
import { getCurrencySymbol } from '../../../utils/price';

type PopUpContentProps = { item: Omit<IStoreItem, 'createdAt' | 'sellerId'> };

const PopUpContent: React.FC<PopUpContentProps> = ({ item }) => {
  const { theme } = useTheme();
  const { t } = useTranslation(undefined, { keyPrefix: 'silkroad.sheet' });
  const { setItem } = usePopupStore();
  const [isBidMode, setIsBidMode] = useState(false);
  const [bidText, setBidText] = useState('');
  const [noteText, setNoteText] = useState('');
  const inputRef = useRef<TextInput>(null);
  const { mutateAsync: bidStoreItemAsync, isPending: isBidPending } =
    useBidStoreItem(item.id);
  const { mutateAsync: buyStoreItemAsync, isPending: isBuyPending } =
    useBuyStoreItem(item.id);
  const { data: wallet } = useWallet();
  const presentSheet = useSheetStore(state => state.present);

  const handleNoteFocus = () => {
    if (presentSheet?.id) {
      SheetAPI.update(presentSheet.id, { initialSnapIndex: 1 });
    }
  };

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
    await bidStoreItemAsync({ bid: bidText, note: noteText });
    setIsBidMode(false);
    setBidText('');
  };

  const handleBuy = async () => {
    try {
      await buyStoreItemAsync();
      setItem(null);
      SheetAPI.replace('notice', {
        icon: (
          <Image
            source={IMAGES.success}
            style={styles.noticeIcon}
            resizeMode="contain"
          />
        ),
        title: t('purchaseSuccess'),
      });
    } catch (error) {
      const appError = error as AppError;
      if (
        appError?.code === 'INSUFFICIENT_GOLD' ||
        appError?.code === 'INSUFFICIENT_USD'
      ) {
        const userBalance =
          item.currency === 'GOLD'
            ? wallet?.goldBalance ?? '0'
            : wallet?.usdBalance ?? '0';
        const currencySymbol = getCurrencySymbol(item.currency);

        SheetAPI.replace('notice', {
          icon: (
            <Image
              source={IMAGES.error2}
              style={styles.noticeIcon}
              resizeMode="contain"
            />
          ),
          title: t('insufficientFundsTitle'),
          message: `${t('insufficientFundsMessage')}\n\n${t(
            'insufficientFundsBalance',
            { balance: userBalance, currency: currencySymbol },
          )}\n${t('insufficientFundsPrice', {
            price: item.price,
            currency: currencySymbol,
          })}`,
        });
      } else {
        console.error('handleBuy', error);
      }
    }
  };

  const isPending = isBidPending || isBuyPending;

  return (
    <View style={styles.container}>
      <Spacer height={verticalScale(32)} />
      <Image source={IMAGES.default_item_image} style={styles.image} />
      <Spacer height={verticalScale(8)} />
      <View style={styles.titleContainer}>
        <Text style={[styles.title, { color: theme.colors.onBackground }]}>
          {item.name}
        </Text>
        <Text style={[styles.price, { color: theme.colors.onBackground }]}>
          {item.price} {item.currency}
        </Text>
      </View>
      <Spacer height={verticalScale(16)} />
      <Text style={[styles.description, { color: theme.colors.onBackground }]}>
        {item.description}
      </Text>
      <Spacer height={verticalScale(32)} />
      <NoteField
        value={noteText}
        onChange={setNoteText}
        placeholder={t('notePlaceholder')}
        style={styles.input}
        onFocus={handleNoteFocus}
      />
      <Spacer height={verticalScale(32)} />
      <View style={styles.actionsRow}>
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
                  backgroundColor: COLORS.surfaceDark4,
                },
              ]}
              keyboardType="numeric"
              returnKeyType="done"
              onSubmitEditing={handleSubmitBid}
              cursorColor={theme.colors.onBackground}
              onBlur={() => bidText === '' && setIsBidMode(false)}
            />
          ) : (
            <Button
              color={[COLORS.surfaceDark4, COLORS.white]}
              label={t('bid') /* "BID/ASK" */}
              onPress={handleBidToggle}
              style={[styles.button, styles.buttonText]}
              loading={isPending}
            />
          )}
        </View>
        <Spacer width={horizontalScale(40)} />
        {/* Sağ taraf: BUY <-> BID/ASK */}
        <Button
          color={[theme.colors.primary, theme.colors.onPrimary]}
          label={isBidMode ? t('bid') : t('buy')}
          onPress={isBidMode ? handleSubmitBid : handleBuy}
          style={[styles.button, styles.buttonText]}
          disabled={isBidMode && !bidText} // input boşsa disable edebilirsin (opsiyonel)
          loading={isPending}
        />
      </View>
      <Spacer height={verticalScale(48)} />
      <Info
        height={verticalScale(22)}
        width={verticalScale(22)}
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
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  titleContainer: {
    flexDirection: 'row',
    gap: horizontalScale(12),
    alignItems: 'center',
  },
  image: { height: horizontalScale(100), width: horizontalScale(100) },
  title: { ...TYPOGRAPHY.body, fontFamily: 'DMSans-Bold' },
  price: { ...TYPOGRAPHY.body },
  description: { ...TYPOGRAPHY.bodySmall },
  actionsRow: {
    flexDirection: 'row',
  },
  button: { height: verticalScale(40), width: horizontalScale(147.5) },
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
    top: verticalScale(0),
    right: horizontalScale(0),
  },
  leftColumn: {
    width: horizontalScale(147.5),
  },
  noticeIcon: {
    height: verticalScale(60),
    width: verticalScale(60),
    marginBottom: verticalScale(8),
  },
});
