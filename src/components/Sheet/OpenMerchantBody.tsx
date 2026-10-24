import React, { useEffect, useMemo, useState } from 'react';
import { Text, View, StyleSheet, TextInput, Alert } from 'react-native';
import { useBottomSheet } from '@gorhom/bottom-sheet';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { COLORS } from '../../theme/colors';
import { IUserItem, SK_AKTARIM_HATA_KODU } from '../../services/inventory/inventory.types';
import { ItemCard } from './ItemCard';
import Button from '../../components/Button';
import { SheetAPI } from '../../store/sheetStore';
import { useAddStoreItem } from '../../hook/terminal/terminal.hook';
import { AppError } from '../../utils/error';
import { aktarimDili, aktarimHataMetni, seviyeliIlanHataMetni } from '../../services/inventory/aktarimHata';

type Props = {
  id: string;
  item: IUserItem;
};

export const OpenMerchantBody: React.FC<Props> = ({ id, item }) => {
  const { t, i18n } = useTranslation();
  const { theme } = useTheme();
  const availableQuantity = useMemo(
    () => item.availableQuantity ?? item.quantity ?? 0,
    [item.availableQuantity, item.quantity],
  );
  const defaultQuantityValue = useMemo(() => {
    const fallback = Math.max(availableQuantity, 0);
    return String(fallback);
  }, [availableQuantity]);
  const [price, setPrice] = useState('99999');
  const [quantity, setQuantity] = useState(defaultQuantityValue);
  const [note, setNote] = useState('');
  const [priceError, setPriceError] = useState<string | null>(null);
  const [quantityError, setQuantityError] = useState<string | null>(null);

  const { mutate: addStoreItem, isPending } = useAddStoreItem();
  const { snapToIndex } = useBottomSheet();

  useEffect(() => {
    setQuantity(defaultQuantityValue);
    setQuantityError(null);
  }, [defaultQuantityValue, item.id]);

  const handleFocus = () => {
    snapToIndex(1);
  };

  const total =
    (parseFloat(price || '0') || 0) * (parseInt(quantity || '0', 10) || 0);

  const sanitizeDigits = (value: string) =>
    value.replace(/[^0-9]/g, '').slice(0, 15);

  const handlePriceChange = (value: string) => {
    const sanitized = sanitizeDigits(value);
    setPrice(sanitized);
    setPriceError(null);
  };

  const handleQuantityChange = (value: string) => {
    if (!value) {
      setQuantity('');
      setQuantityError(null);
      return;
    }
    const sanitized = sanitizeDigits(value);
    if (!sanitized) {
      setQuantity('');
      return;
    }
    const parsed = parseInt(sanitized, 10);
    const limited =
      availableQuantity > 0 ? Math.min(parsed, availableQuantity) : parsed;
    setQuantity(String(limited));
    setQuantityError(null);
  };

  const isQuantityConflictError = (error: unknown) => {
    if (!error) return false;
    const appError = error as AppError;
    if (appError?.status === 409) return true;
    const originalStatus =
      typeof (appError?.original as any)?.status === 'number'
        ? (appError?.original as any).status
        : undefined;
    return originalStatus === 409;
  };

  const validateInputs = () => {
    let hasError = false;
    const numericPrice = parseFloat(price || '0');
    const numericQuantity = parseInt(quantity || '0', 10);

    if (!price || numericPrice <= 0) {
      setPriceError(t('openMerchant.errors.priceRequired'));
      hasError = true;
    }

    if (!numericQuantity || numericQuantity <= 0) {
      setQuantityError(t('openMerchant.errors.quantityTooLow'));
      hasError = true;
    } else if (availableQuantity > 0 && numericQuantity > availableQuantity) {
      setQuantityError(
        t('openMerchant.errors.quantityTooHigh', { max: availableQuantity }),
      );
      hasError = true;
    }

    return { isValid: !hasError, numericQuantity };
  };

  const handleListForSale = () => {
    const { isValid, numericQuantity } = validateInputs();
    if (!isValid) return;

    addStoreItem(
      {
        userItemId: item.id,
        price,
        quantity: numericQuantity,
        note: note.trim() || undefined,
      },
      {
        onSuccess: () => {
          SheetAPI.close(id);
        },
        onError: error => {
          console.error('Add store item error', error);
          // 409 SK_ITEM_NOT_TRANSFERABLE "miktar fazla" DEĞİLDİR. Server Blok 125 (KARAR 85):
          // gövde `details {itemCode, en, tr}` taşır → önce sunucunun seçili dildeki sözü,
          // yoksa katalog yedeği (iOS ErrorMapper / SKPaketServisi.sinifla ile aynı sıra).
          const ae = error as unknown as AppError | undefined;
          if (ae?.backendCode === SK_AKTARIM_HATA_KODU) {
            Alert.alert(
              t('openMerchant.title'),
              aktarimHataMetni(ae, aktarimDili(i18n.language), t('errors.sk.notTransferable')),
            );
            return;
          }
          // 425a: +N satırı ilan edilemez — sebep sunucunun sözüyle (KARAR 130 a; onay 101).
          const seviyeli = seviyeliIlanHataMetni(ae, aktarimDili(i18n.language), t('market.leveled.reject'));
          if (seviyeli !== null) {
            Alert.alert(t('openMerchant.title'), seviyeli);
            return;
          }
          if (isQuantityConflictError(error)) {
            setQuantityError(
              t('openMerchant.errors.quantityTooHigh', {
                max: availableQuantity,
              }),
            );
            return;
          }
          Alert.alert(
            t('openMerchant.title'),
            t('openMerchant.errors.unknown'),
          );
        },
      },
    );
  };

  const handleCancel = () => {
    SheetAPI.close(id);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View
          style={[styles.titleBox, { borderBottomColor: theme.colors.primary }]}
        >
          <Text style={[styles.title, { color: theme.colors.onBackground }]}>
            {t('openMerchant.title')}
          </Text>
        </View>
      </View>

      <View style={styles.itemSection}>
        <ItemCard item={item} />
      </View>

      <View style={styles.formSection}>
        <View style={styles.fieldContainer}>
          <View style={styles.inputRow}>
            <Text style={[styles.label, { color: theme.colors.onBackground }]}>
              {t('openMerchant.price')}
            </Text>
            <View
              style={[
                styles.inputField,
                { backgroundColor: COLORS.surfaceDark3 },
              ]}
            >
              <TextInput
                style={[styles.inputText, { color: theme.colors.onBackground }]}
                value={price}
                onChangeText={handlePriceChange}
                keyboardType="number-pad"
                maxLength={15}
                onFocus={handleFocus}
              />
            </View>
          </View>
          {priceError ? (
            <Text style={[styles.errorText, { color: theme.colors.error }]}>
              {priceError}
            </Text>
          ) : null}
        </View>

        <View style={[styles.fieldContainer, styles.inputSpacing]}>
          <View style={styles.inputRow}>
            <View style={styles.labelColumn}>
              <Text
                style={[styles.label, { color: theme.colors.onBackground }]}
              >
                {t('openMerchant.quantity')}
              </Text>
              <Text
                style={[styles.subLabel, { color: theme.colors.text.muted2 }]}
              >
                {t('openMerchant.available', { count: availableQuantity })}
              </Text>
            </View>
            <View
              style={[
                styles.inputField,
                { backgroundColor: COLORS.surfaceDark3 },
              ]}
            >
              <TextInput
                style={[styles.inputText, { color: theme.colors.onBackground }]}
                value={quantity}
                onChangeText={handleQuantityChange}
                keyboardType="number-pad"
                maxLength={15}
                onFocus={handleFocus}
              />
            </View>
          </View>
          {quantityError ? (
            <Text style={[styles.errorText, { color: theme.colors.error }]}>
              {quantityError}
            </Text>
          ) : null}
        </View>

        <View style={[styles.inputRow, styles.inputSpacing]}>
          <Text style={[styles.label, { color: theme.colors.onBackground }]}>
            {t('openMerchant.total')}
          </Text>
          <View
            style={[
              styles.inputField,
              { backgroundColor: COLORS.surfaceDark3 },
            ]}
          >
            <Text
              style={[styles.inputText, { color: theme.colors.onBackground }]}
            >
              {total}
            </Text>
          </View>
        </View>

        <View style={styles.noteSection}>
          {note.length === 0 && (
            <Text
              style={[
                styles.placeholderText,
                { color: theme.colors.text.muted2 },
              ]}
            >
              {t('openMerchant.notePlaceholder')}
            </Text>
          )}
          <TextInput
            style={[
              styles.noteInput,
              {
                backgroundColor: COLORS.surfaceDark3,
                color: theme.colors.onBackground,
              },
            ]}
            value={note}
            onChangeText={setNote}
            multiline
            onFocus={handleFocus}
          />
        </View>
      </View>

      <View style={styles.buttonRow}>
        <View style={styles.buttonContainer}>
          <Button
            label={t('openMerchant.cancel')}
            filled={false}
            color={[theme.colors.primary]}
            style={[styles.button, undefined]}
            onPress={handleCancel}
          />
        </View>
        <View style={styles.buttonContainer}>
          <Button
            label={t('openMerchant.listForSale')}
            filled={true}
            style={[styles.button, undefined]}
            onPress={handleListForSale}
            loading={isPending}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: verticalScale(20),
    marginBottom: verticalScale(32),
    alignItems: 'center',
    position: 'relative',
  },
  titleBox: {
    width: horizontalScale(120),
    height: verticalScale(40),
    borderBottomWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: moderateScale(16),
    fontFamily: 'Inter-SemiBold',
  },
  itemSection: {
    alignItems: 'center',
  },
  formSection: {
    marginTop: verticalScale(24),
    marginBottom: verticalScale(24),
  },
  fieldContainer: {
    width: '100%',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inputSpacing: {
    marginTop: verticalScale(20),
  },
  label: {
    fontSize: moderateScale(16),
    fontFamily: 'Inter-SemiBold',
  },
  labelColumn: {
    flex: 1,
  },
  subLabel: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Regular',
    marginTop: verticalScale(2),
  },
  inputField: {
    width: horizontalScale(165),
    height: verticalScale(35),
    borderRadius: moderateScale(8),
    justifyContent: 'center',
    paddingHorizontal: horizontalScale(12),
  },
  inputText: {
    fontSize: moderateScale(14),
    fontFamily: 'Inter-Regular',
    width: '100%',
    height: '100%',
    textAlignVertical: 'center',
  },
  noteSection: {
    marginTop: verticalScale(20),
    position: 'relative',
  },
  noteInput: {
    width: '100%',
    height: verticalScale(40),
    borderRadius: moderateScale(4),
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(8),
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Regular',
  },
  placeholderText: {
    position: 'absolute',
    top: verticalScale(8),
    left: horizontalScale(12),
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Italic',
    pointerEvents: 'none',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: horizontalScale(20),
    marginBottom: verticalScale(48),
  },
  buttonContainer: {
    flex: 1,
  },
  button: {
    width: '100%',
    height: verticalScale(45),
    borderRadius: moderateScale(16),
  },
  errorText: {
    marginTop: verticalScale(4),
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Regular',
  },
});
