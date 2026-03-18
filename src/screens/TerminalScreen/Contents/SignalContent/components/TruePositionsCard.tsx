import React, { useMemo, memo, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../../../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../../utils/metrics';
import Check from '../../../../../assets/icons/Check.svg';
import Play from '../../../../../assets/icons/play.svg';
import Info from '../../../../../assets/icons/info.svg';
import { SheetAPI } from '../../../../../store/sheetStore';
import { useApplySignal } from '../hooks/signal.hook';
import { ICurrentSignal, ISignalAsset } from '../services/signal.types';
import { COLORS } from '../../../../../theme/colors';
import { useTranslation } from 'react-i18next';

type TruePositionsCardProps = {
  signal: ICurrentSignal;
};

const TruePositionsCard = ({ signal }: TruePositionsCardProps) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const { mutate: applySignal } = useApplySignal();

  const { variableAssets, cashPercentage } = useMemo(() => {
    if (!signal?.assets?.length) {
      return { variableAssets: [], cashPercentage: 100 };
    }

    const usdt = signal.assets.find(
      (a: ISignalAsset) => a.symbol.toUpperCase() === 'USDT',
    );

    const others = signal.assets
      .filter((a: ISignalAsset) => a.symbol.toUpperCase() !== 'USDT')
      .sort((a: ISignalAsset, b: ISignalAsset) => b.percentage - a.percentage);

    return { variableAssets: others, cashPercentage: usdt?.percentage ?? 0 };
  }, [signal]);

  const handleApplySignal = useCallback(() => {
    SheetAPI.open(
      'dialog',
      {
        title: 'Apply Signal',
        message:
          'This action will rebalance your True Positions according to the latest signal. Do you want to continue?',
        primary: {
          label: 'Apply',
          onPress: async () => {
            applySignal();
            SheetAPI.close('dialog');
          },
        },
        secondary: {
          label: 'Cancel',
          onPress: async () => {},
        },
      },
      {
        allowBackdropClose: true,
        snapPoints: ['30%'],
      },
    );
  }, [applySignal]);

  return (
    <View style={[styles.card, { backgroundColor: COLORS.cardBg }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleBlock}>
          <Text style={[styles.title, { color: theme.colors.onBackground }]}>
            True Position
          </Text>
          {signal.truePositionLabel ? (
            <View
              style={[
                styles.labelBadge,
                { backgroundColor: theme.colors.primary + '12' },
              ]}
            >
              <View
                style={[
                  styles.labelIconWrap,
                  { backgroundColor: theme.colors.primary + '20' },
                ]}
              >
                <Check
                  color={theme.colors.primary}
                  width={horizontalScale(14)}
                  height={verticalScale(14)}
                />
              </View>
              <Text style={[styles.labelText, { color: theme.colors.primary }]}>
                {signal.truePositionLabel}
              </Text>
            </View>
          ) : null}
          {signal.description ? (
            <View
              style={[
                styles.descriptionCard,
                { backgroundColor: theme.colors.primary + '12' },
              ]}
            >
              <View
                style={[
                  styles.descriptionIconWrap,
                  { backgroundColor: theme.colors.primary + '20' },
                ]}
              >
                <Info
                  width={moderateScale(12)}
                  height={moderateScale(12)}
                  color={theme.colors.primary}
                />
              </View>
              <Text
                style={[styles.description, { color: theme.colors.text.muted }]}
              >
                {signal.description}
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* Asset allocation pills */}
      <View style={styles.assetsContainer}>
        {variableAssets.map((asset: ISignalAsset) => (
          <View
            key={asset.id}
            style={[styles.assetPill, { backgroundColor: COLORS.white5 }]}
          >
            <Text style={styles.assetPercentage}>%{asset.percentage}</Text>
            <Text style={styles.assetSymbol}>
              {asset.symbol.toUpperCase()}
            </Text>
          </View>
        ))}
        {cashPercentage > 0 && (
          <View style={[styles.assetPill, { backgroundColor: COLORS.white5 }]}>
            <Text style={styles.assetPercentage}>%{cashPercentage}</Text>
            <Text style={styles.assetSymbol}>CASH</Text>
          </View>
        )}
      </View>

      {/* Apply button */}
      <TouchableOpacity
        style={[styles.applyButton, { backgroundColor: theme.colors.primary }]}
        onPress={handleApplySignal}
        activeOpacity={0.8}
      >
        <Play
          width={moderateScale(14)}
          height={moderateScale(14)}
          fill={theme.colors.background}
        />
        <Text style={[styles.applyText, { color: theme.colors.background }]}>
          {t('signal.applySignal', 'Apply Signal')}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default memo(TruePositionsCard);

const styles = StyleSheet.create({
  card: {
    borderRadius: moderateScale(16),
    padding: moderateScale(14),
  },
  header: {
    gap: verticalScale(10),
    marginBottom: verticalScale(14),
  },
  titleBlock: {
    gap: verticalScale(8),
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(16),
  },
  labelBadge: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: horizontalScale(8),
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(10),
    borderRadius: moderateScale(8),
  },
  labelIconWrap: {
    width: moderateScale(20),
    height: moderateScale(20),
    borderRadius: moderateScale(6),
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: verticalScale(1),
  },
  labelText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
    flexShrink: 1,
    lineHeight: moderateScale(18),
  },
  descriptionCard: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: horizontalScale(8),
    marginRight: horizontalScale(20),
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(9),
    borderRadius: moderateScale(8),
  },
  descriptionIconWrap: {
    width: moderateScale(20),
    height: moderateScale(20),
    borderRadius: moderateScale(6),
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: verticalScale(1),
  },
  assetsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: horizontalScale(6),
    marginBottom: verticalScale(14),
  },
  assetPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(4),
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(5),
    borderRadius: moderateScale(8),
  },
  assetPercentage: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(12),
    color: COLORS.white,
  },
  assetSymbol: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(11),
    color: COLORS.white60,
  },
  description: {
    flexShrink: 1,
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(11),
    lineHeight: moderateScale(16),
  },
  applyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: horizontalScale(6),
    paddingVertical: verticalScale(10),
    borderRadius: moderateScale(10),
  },
  applyText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
  },
});
