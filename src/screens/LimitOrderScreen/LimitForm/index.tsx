import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { useTranslation } from 'react-i18next';
import { COLORS } from '../../../theme/colors';
import { useTerminalStore } from '../../TerminalScreenV2/store/terminalStore';
import { Icon } from '../../../components/Icon';

interface LimitFormProps {
  limitPrice?: number;
  onUseMarket?: () => void;
}

const LimitForm = ({
  limitPrice: propLimitPrice,
  onUseMarket,
}: LimitFormProps) => {
  const { t } = useTranslation();
  const selectedPair = useTerminalStore(s => s.selectedPair);
  const tradeMode = useTerminalStore(s => s.tradeMode);
  const storeLimitPrice = useTerminalStore(s => s.limitPrice);

  const triggerPrice =
    propLimitPrice !== undefined ? propLimitPrice : storeLimitPrice;
  if (!selectedPair) return null;
  const assetName =
    tradeMode === 'BUY'
      ? selectedPair.quoteItemName
      : selectedPair.baseItemName;
  return (
    <View style={styles.container}>
      <View
        style={[
          styles.inputContainer,
          { borderColor: COLORS.cyan, borderWidth: 1 },
        ]}
      >
        <View style={styles.inputLabelContainer}>
          <Text style={styles.label}>{t('limitOrder.triggerPrice')}</Text>
          <Pressable onPress={onUseMarket}>
            <Text style={styles.useMarket}>{t('limitOrder.useMarket')}</Text>
          </Pressable>
        </View>
        <Text style={styles.inputValue}>
          {triggerPrice} {assetName}
        </Text>
      </View>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>{t('limitOrder.expiry')}</Text>
        <View style={styles.inputValueContainer}>
          <Text style={styles.inputValue}>{t('limitOrder.never')}</Text>
          <Icon
            name="caret-down"
            color={COLORS.white}
            size={16}
            style={{
              transform: [{ rotate: '180deg' }],
              marginTop: verticalScale(3),
            }}
          />
        </View>
      </View>
    </View>
  );
};

export default LimitForm;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: horizontalScale(16),
    gap: verticalScale(8),
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: verticalScale(16),
    paddingVertical: verticalScale(12),
    borderRadius: moderateScale(16),
    backgroundColor: COLORS.black20,
  },
  inputLabelContainer: {
    gap: verticalScale(4),
  },
  inputValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: verticalScale(4),
  },
  label: {
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Medium',
    color: COLORS.white60,
  },
  useMarket: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Regular',
    color: COLORS.white60,
  },
  inputValue: {
    fontSize: moderateScale(15),
    fontFamily: 'Inter-SemiBold',
    color: COLORS.white,
  },
});
