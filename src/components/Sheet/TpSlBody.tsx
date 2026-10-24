import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { TYPOGRAPHY } from '../../theme/typography';
import { SheetAPI } from '../../store/sheetStore';
import { useBottomSheet } from '@gorhom/bottom-sheet';
import {
  useAddOrderToPosition,
  useAddOrderToOrder,
} from '../../hook/market/market.hook';
import { girdiSayisi } from '../../sk/terminal/bicim';

/** Server'a giden TP/SL fiyatı: kanonik noktalı metin ya da null (TR "12,5" → "12.5"). */
const tpSlMetni = (s: string): string | null => {
  const n = girdiSayisi(s);
  return n === null ? null : String(n);
};

type Props = {
  id: string;
  targetId: string;
  type: 'position' | 'order';
  side: 'LONG' | 'SHORT';
  entryPrice: number;
  currentPrice?: number;
  initialTakeProfit?: string;
  initialStopLoss?: string;
};

export const TpSlBody: React.FC<Props> = ({
  id,
  targetId,
  type,
  side,
  entryPrice,
  initialTakeProfit = '',
  initialStopLoss = '',
}) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [takeProfit, setTakeProfit] = useState(initialTakeProfit);
  const [stopLoss, setStopLoss] = useState(initialStopLoss);
  const [error, setError] = useState<string | null>(null);

  const { snapToIndex } = useBottomSheet();

  // Mutation Hookları
  const { mutateAsync: updatePosition, isPending: isPosLoading } =
    useAddOrderToPosition();
  const { mutateAsync: updateOrder, isPending: isOrdLoading } =
    useAddOrderToOrder();

  const isLoading = isPosLoading || isOrdLoading;

  const validate = () => {
    // TR "12,5" → 12.5 (parseFloat "12,5"i 12 okurdu).
    const tp = girdiSayisi(takeProfit) ?? NaN;
    const sl = girdiSayisi(stopLoss) ?? NaN;

    if (isNaN(tp) && isNaN(sl)) {
      return true;
    }

    if (!isNaN(tp)) {
      if (side === 'LONG' && tp <= entryPrice) {
        setError(t('tpSl.tpAboveEntryLong'));
        return false;
      }
      if (side === 'SHORT' && tp >= entryPrice) {
        setError(t('tpSl.tpBelowEntryShort'));
        return false;
      }
    }

    if (!isNaN(sl)) {
      if (side === 'LONG' && sl >= entryPrice) {
        setError(t('tpSl.slBelowEntryLong'));
        return false;
      }
      if (side === 'SHORT' && sl <= entryPrice) {
        setError(t('tpSl.slAboveEntryShort'));
        return false;
      }
    }

    setError(null);
    return true;
  };

  const handleSave = async () => {
    if (!validate()) return;

    const payload = {
      id: targetId,
      order: {
        takeProfitPrice: tpSlMetni(takeProfit),
        stopLossPrice: tpSlMetni(stopLoss),
      },
    };

    try {
      if (type === 'position') {
        await updatePosition(payload);
      } else {
        await updateOrder(payload);
      }
      SheetAPI.close(id);
    } catch (err) {
      console.error('TP/SL Update Failed', err);
      setError(t('tpSl.updateFailed'));
    }
  };

  const handleCancel = () => {
    SheetAPI.close(id);
  };

  const handleFocus = () => {
    snapToIndex(1);
    setError(null);
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.colors.onBackground }]}>
        {t('tpSl.title', { price: entryPrice })}
      </Text>

      {error && (
        <Text style={[styles.errorText, { color: theme.colors.error }]}>
          {error}
        </Text>
      )}

      <View style={styles.row}>
        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: theme.colors.text.muted }]}>
            {t('tpSl.takeProfit')}
          </Text>
          <View
            style={[
              styles.inputWrapper,
              { backgroundColor: theme.colors.surfaceVariant },
            ]}
          >
            <TextInput
              style={[styles.input, { color: theme.colors.onBackground }]}
              placeholder={t('common.price')}
              placeholderTextColor={theme.colors.text.muted}
              keyboardType="numeric"
              value={takeProfit}
              onChangeText={text => {
                setTakeProfit(text);
                setError(null);
              }}
              onFocus={handleFocus}
            />
          </View>
        </View>

        <View style={{ width: horizontalScale(40) }} />

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: theme.colors.text.muted }]}>
            {t('tpSl.stopLoss')}
          </Text>
          <View
            style={[
              styles.inputWrapper,
              { backgroundColor: theme.colors.surfaceVariant },
            ]}
          >
            <TextInput
              style={[styles.input, { color: theme.colors.onBackground }]}
              placeholder={t('common.price')}
              placeholderTextColor={theme.colors.text.muted}
              keyboardType="numeric"
              value={stopLoss}
              onChangeText={text => {
                setStopLoss(text);
                setError(null);
              }}
              onFocus={handleFocus}
            />
          </View>
        </View>
      </View>

      <View style={styles.buttonsRow}>
        <TouchableOpacity
          onPress={handleCancel}
          disabled={isLoading}
          style={[styles.button, { backgroundColor: 'transparent' }]}
        >
          <Text
            style={[styles.buttonText, { color: theme.colors.onBackground }]}
          >
            {t('common.cancel')}
          </Text>
        </TouchableOpacity>

        <View style={{ width: horizontalScale(40) }} />

        <TouchableOpacity
          onPress={handleSave}
          disabled={isLoading}
          style={[
            styles.button,
            {
              backgroundColor: theme.colors.primary,
              opacity: isLoading ? 0.6 : 1,
            },
          ]}
        >
          {isLoading ? (
            <ActivityIndicator color={theme.colors.background} />
          ) : (
            <Text
              style={[styles.buttonText, { color: theme.colors.background }]}
            >
              {t('common.save')}
            </Text>
          )}
        </TouchableOpacity>
      </View>
      <View style={{ flex: 1 }} />
    </View>
  );
};

const styles = StyleSheet.create({
  // ... eski stiller aynı kalabilir
  // Sadece errorText ekleyelim:
  errorText: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Medium',
    textAlign: 'center',
    marginTop: verticalScale(8),
  },
  container: {
    paddingTop: verticalScale(24),
    paddingHorizontal: horizontalScale(16),
    paddingBottom: verticalScale(16),
    flexGrow: 1,
  },
  title: {
    ...TYPOGRAPHY.bodySmall,
    fontFamily: 'Inter-SemiBold',
    textAlign: 'center', // Başlığı ortala
  },
  row: {
    flexDirection: 'row',
    marginTop: verticalScale(20),
    justifyContent: 'center', // Inputları ortala
  },
  fieldGroup: {
    flexDirection: 'column',
  },
  label: {
    ...TYPOGRAPHY.caption,
    marginBottom: verticalScale(6),
  },
  inputWrapper: {
    borderRadius: moderateScale(4),
    paddingVertical: verticalScale(4),
    paddingHorizontal: horizontalScale(8),
    height: verticalScale(32),
    justifyContent: 'center',
    width: horizontalScale(140),
  },
  input: {
    ...TYPOGRAPHY.caption,
    padding: 0,
  },
  buttonsRow: {
    flexDirection: 'row',
    marginTop: verticalScale(30),
    justifyContent: 'center',
  },
  button: {
    width: horizontalScale(140), // Biraz küçülttüm
    height: verticalScale(40),
    borderRadius: moderateScale(16),
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    ...TYPOGRAPHY.button,
  },
});
