import React, { useState } from 'react';
import { Text, View, StyleSheet, TextInput } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { COLORS } from '../../theme/colors';
import { IUserItem } from '../../services/inventory/inventory.types';
import { ItemCard } from './ItemCard';
import Button from '../../components/Button';

type Props = {
  id: string;
  item: IUserItem;
};

export const OpenMerchantBody: React.FC<Props> = ({ id, item }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [price, setPrice] = useState('1260');
  const [quantity, setQuantity] = useState('1');
  const [note, setNote] = useState('');

  const total = (parseFloat(price) || 0) * (parseInt(quantity) || 0);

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
              onChangeText={setPrice}
              keyboardType="numeric"
            />
          </View>
        </View>

        <View style={[styles.inputRow, styles.inputSpacing]}>
          <Text style={[styles.label, { color: theme.colors.onBackground }]}>
            {t('openMerchant.quantity')}
          </Text>
          <View
            style={[
              styles.inputField,
              { backgroundColor: COLORS.surfaceDark3 },
            ]}
          >
            <TextInput
              style={[styles.inputText, { color: theme.colors.onBackground }]}
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="numeric"
            />
          </View>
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
            onPress={() => {}}
          />
        </View>
        <View style={styles.buttonContainer}>
          <Button
            label={t('openMerchant.listForSale')}
            filled={true}
            style={[styles.button, undefined]}
            onPress={() => {}}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: horizontalScale(16),
  },
  header: {
    paddingTop: verticalScale(20),
    marginBottom: verticalScale(32),
    alignItems: 'center',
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
    fontFamily: 'DMSans-SemiBold',
  },
  itemSection: {
    marginBottom: verticalScale(32),
    alignItems: 'center',
  },
  formSection: {
    marginTop: verticalScale(24),
    marginBottom: verticalScale(24),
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
    fontFamily: 'DMSans-SemiBold',
  },
  inputField: {
    width: horizontalScale(165),
    height: verticalScale(35),
    borderRadius: moderateScale(8),
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingHorizontal: horizontalScale(12),
  },
  inputText: {
    fontSize: moderateScale(14),
    fontFamily: 'DMSans-Regular',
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
    fontFamily: 'DMSans-Regular',
  },
  placeholderText: {
    position: 'absolute',
    top: verticalScale(8),
    left: horizontalScale(12),
    fontSize: moderateScale(12),
    fontFamily: 'DMSans-Italic',
    pointerEvents: 'none',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: verticalScale(24),
  },
  buttonContainer: {
    flex: 0,
  },
  button: {
    width: horizontalScale(170),
    height: verticalScale(45),
    borderRadius: moderateScale(16),
  },
});
