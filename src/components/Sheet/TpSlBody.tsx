import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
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

type Props = {
  id: string;
  // İstersen dışarıdan initial değer alabilirsin:
  initialTakeProfit?: string;
  initialStopLoss?: string;
  onSave?: (tp: string, sl: string) => void;
};

export const TpSlBody: React.FC<Props> = ({
  id,
  initialTakeProfit = '',
  initialStopLoss = '',
  onSave,
}) => {
  const { theme } = useTheme();
  const [takeProfit, setTakeProfit] = useState(initialTakeProfit);
  const [stopLoss, setStopLoss] = useState(initialStopLoss);

  const { snapToIndex } = useBottomSheet();

  const handleCancel = () => {
    SheetAPI.close(id);
  };

  const handleSave = () => {
    onSave?.(takeProfit.trim(), stopLoss.trim());
    SheetAPI.close(id);
  };

  const handleFocus = () => {
    snapToIndex(1);
  };

  return (
    <View style={styles.container}>
      {/* Başlık */}
      <Text
        style={[
          styles.title,
          {
            color: theme.colors.onBackground,
          },
        ]}
      >
        TP/SL
      </Text>

      {/* Inputlar */}
      <View style={styles.row}>
        {/* Take Profit */}
        <View style={styles.fieldGroup}>
          <Text
            style={[
              styles.label,
              {
                color: theme.colors.text.muted,
              },
            ]}
          >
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
              onChangeText={setTakeProfit}
              onFocus={handleFocus}
            />
          </View>
        </View>

        {/* Boşluk */}
        <View style={{ width: horizontalScale(40) }} />

        {/* Stop Loss */}
        <View style={styles.fieldGroup}>
          <Text
            style={[
              styles.label,
              {
                color: theme.colors.text.muted,
              },
            ]}
          >
            Stop Loss
          </Text>

          <View
            style={[
              styles.inputWrapper,
              {
                width: horizontalScale(152),
                backgroundColor: theme.colors.surfaceVariant,
              },
            ]}
          >
            <TextInput
              style={[styles.input, { color: theme.colors.primary }]}
              placeholder="Price"
              placeholderTextColor={theme.colors.text.muted}
              keyboardType="numeric"
              value={stopLoss}
              onChangeText={setStopLoss}
              onFocus={handleFocus}
            />
          </View>
        </View>
      </View>

      {/* Butonlar */}
      <View style={styles.buttonsRow}>
        <TouchableOpacity
          onPress={handleCancel}
          activeOpacity={0.7}
          style={[
            styles.button,
            {
              backgroundColor: 'transparent',
            },
          ]}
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
          activeOpacity={0.7}
          style={[styles.button, { backgroundColor: theme.colors.primary }]}
        >
          <Text style={[styles.buttonText, { color: theme.colors.background }]}>
            Save
          </Text>
        </TouchableOpacity>
      </View>

      <View style={{ flex: 1 }} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: verticalScale(24),
    paddingHorizontal: horizontalScale(16),
    paddingBottom: verticalScale(16),
    flexGrow: 1,
  },
  title: {
    ...TYPOGRAPHY.bodySmall,
    fontFamily: 'DMSans-SemiBold',
  },
  row: {
    flexDirection: 'row',
    marginTop: verticalScale(20),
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
    width: horizontalScale(160),
    height: verticalScale(40),
    borderRadius: moderateScale(16),
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    ...TYPOGRAPHY.button,
  },
});
