import React, { useState } from 'react';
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

type Props = {
  id: string;
  targetId: string; // Position ID veya Order ID
  type: 'position' | 'order';
  side: 'LONG' | 'SHORT';
  entryPrice: number; // Validasyon için gerekli
  currentPrice?: number; // Validasyon için opsiyonel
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
    const tp = parseFloat(takeProfit);
    const sl = parseFloat(stopLoss);

    if (isNaN(tp) && isNaN(sl)) {
      // İkisi de boşsa hata değil, temizleme işlemidir.
      return true;
    }

    if (!isNaN(tp)) {
      if (side === 'LONG' && tp <= entryPrice) {
        setError('TP must be higher than entry price for LONG.');
        return false;
      }
      if (side === 'SHORT' && tp >= entryPrice) {
        setError('TP must be lower than entry price for SHORT.');
        return false;
      }
    }

    if (!isNaN(sl)) {
      if (side === 'LONG' && sl >= entryPrice) {
        setError('SL must be lower than entry price for LONG.');
        return false;
      }
      if (side === 'SHORT' && sl <= entryPrice) {
        setError('SL must be higher than entry price for SHORT.');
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
        takeProfitPrice: takeProfit || null, // Boş string ise null gönder (silmek için)
        stopLossPrice: stopLoss || null,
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
      setError('Failed to update TP/SL');
    }
  };

  const handleCancel = () => {
    SheetAPI.close(id);
  };

  const handleFocus = () => {
    snapToIndex(1);
    setError(null); // Focus olunca hatayı temizle
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.colors.onBackground }]}>
        TP/SL (Entry: {entryPrice})
      </Text>

      {/* Hata Mesajı */}
      {error && (
        <Text style={[styles.errorText, { color: theme.colors.error }]}>
          {error}
        </Text>
      )}

      <View style={styles.row}>
        {/* Take Profit */}
        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: theme.colors.text.muted }]}>
            Take Profit
          </Text>
          <View
            style={[
              styles.inputWrapper,
              { backgroundColor: theme.colors.surfaceVariant },
            ]}
          >
            <TextInput
              style={[styles.input, { color: theme.colors.primary }]}
              placeholder="Price"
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

        {/* Stop Loss */}
        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: theme.colors.text.muted }]}>
            Stop Loss
          </Text>
          <View
            style={[
              styles.inputWrapper,
              { backgroundColor: theme.colors.surfaceVariant },
            ]}
          >
            <TextInput
              style={[styles.input, { color: theme.colors.primary }]}
              placeholder="Price"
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
            Cancel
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
              Save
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
    fontFamily: 'DMSans-Medium',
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
    fontFamily: 'DMSans-SemiBold',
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
