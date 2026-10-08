import React, { useMemo, memo, useCallback, useState } from 'react';
import { View, Text, TouchableOpacity, Pressable } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../../utils/metrics';
import Check from '../../../../../assets/icons/Check.svg';
import Play from '../../../../../assets/icons/play.svg';
import Info from '../../../../../assets/icons/info.svg';
import ArrowRight from '../../../../../assets/icons/arrow-right.svg';
import { SheetAPI } from '../../../../../store/sheetStore';
import { useExecuteSignal, useCanExecuteSignal } from '../hooks/signal.hook';
import { ICurrentSignal, ISignalAsset } from '../services/signal.types';
import { ekranStili, useRenk } from '../../../../../sk/ekran/tema';
import { K } from '../../../../../sk/ekran/klasik';
import { useTranslation } from 'react-i18next';

type TruePositionsCardProps = {
  signal: ICurrentSignal;
};

const TruePositionsCard = ({ signal }: TruePositionsCardProps) => {
  const r = useRenk();
  const styles = useStyles();
  const { t } = useTranslation();
  const { mutate: executeSignalMutation } = useExecuteSignal();
  const { data: canExecuteData } = useCanExecuteSignal();
  const [labelExpanded, setLabelExpanded] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);

  const canExecute = canExecuteData?.canExecute ?? true;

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

  const handleExecuteSignal = useCallback(() => {
    if (!canExecute) {
      SheetAPI.open(
        'notice',
        {
          title: canExecuteData?.message ?? t('signal.execute.cannotExecute'),
          autoDismissMs: 3000,
        },
        { allowBackdropClose: true },
      );
      return;
    }
    SheetAPI.open(
      'dialog',
      {
        title: t('signal.execute.confirmTitle'),
        message: t('signal.execute.confirmMessage'),
        primary: {
          label: t('signal.execute.confirmButton'),
          onPress: async () => {
            executeSignalMutation();
          },
        },
        secondary: {
          label: t('common.close'),
          onPress: async () => {},
        },
      },
      {
        allowBackdropClose: true,
        snapPoints: ['30%'],
      },
    );
  }, [canExecute, canExecuteData, executeSignalMutation, t]);

  return (
    <View style={[styles.card, { backgroundColor: r('kart', K.black20) }]}>
      {/* Header row: title on left, execute button on right */}
      <View style={styles.headerRow}>
        <View style={styles.titleWithArrow}>
          <Text style={[styles.title, { color: r('metin', K.white2) }]}>
            {t('signal.truePosition')}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.executeButton, !canExecute && { opacity: 0.4 }]}
          onPress={handleExecuteSignal}
          activeOpacity={0.8}
          hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
        >
          <Text style={[styles.goText, { color: r('kor', K.hF7931A) }]}>
            {t('signal.execute.button')}
          </Text>
          <View style={{ marginTop: verticalScale(1) }}>
            <ArrowRight
              width={moderateScale(12)}
              height={moderateScale(12)}
              color={r('metin', K.white)}
            />
          </View>
        </TouchableOpacity>
      </View>

      {/* Signal label balloon with assets inside */}
      {signal.truePositionLabel ? (
        <Pressable
          onPressIn={() => setLabelExpanded(true)}
          onPressOut={() => setLabelExpanded(false)}
          style={[
            styles.labelBadge,
            { backgroundColor: r('girdi', K.black20) },
          ]}
        >
          <View
            style={[
              styles.labelIconWrap,
              { backgroundColor: r('girdi', K.black20) },
            ]}
          >
            <Check
              color={r('vurgu', K.cyan)}
              width={horizontalScale(10)}
              height={verticalScale(10)}
            />
          </View>
          {labelExpanded ? (
            <View style={styles.labelContent}>
              <Text style={[styles.labelText, { color: r('vurgu', K.cyan) }]}>
                {signal.truePositionLabel}
              </Text>
              {/* Asset allocation inside balloon */}
              <View style={styles.assetsList}>
                {variableAssets.map((asset: ISignalAsset) => (
                  <View key={asset.id} style={styles.assetRow}>
                    <Text style={styles.assetPercentage}>%{asset.percentage}</Text>
                    <Text style={[styles.assetSymbol, { color: r('vurgu', K.cyan) }]}>
                      {t('signal.spotAsset', {
                        symbol: asset.symbol.toUpperCase(),
                      })}
                    </Text>
                  </View>
                ))}
                {cashPercentage >= 0 && (
                  <View style={styles.assetRow}>
                    <Text style={styles.assetPercentage}>%{cashPercentage}</Text>
                    <Text style={[styles.assetSymbol, { color: r('vurgu', K.cyan) }]}>
                      {t('signal.cashZero')}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          ) : (
            <Text
              style={[styles.labelText, { color: r('vurgu', K.cyan) }]}
              numberOfLines={1}
            >
              {signal.truePositionLabel.split('\n')[0]}
            </Text>
          )}
        </Pressable>
      ) : null}

      {/* Operator notes */}
      {signal.description ? (
        <Pressable
          onPressIn={() => setDescExpanded(true)}
          onPressOut={() => setDescExpanded(false)}
          style={[
            styles.descriptionCard,
            { backgroundColor: r('girdi', K.black20) },
          ]}
        >
          <View
            style={[
              styles.descriptionIconWrap,
              { backgroundColor: r('girdi', K.black20) },
            ]}
          >
            <Info
              width={moderateScale(12)}
              height={moderateScale(12)}
              color={r('vurgu', K.cyan)}
            />
          </View>
          <Text
            style={[
              styles.description,
              !descExpanded && { marginTop: verticalScale(1) },
            ]}
            numberOfLines={descExpanded ? undefined : 1}
          >
            {descExpanded
              ? signal.description
              : signal.description.split('\n').pop()}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
};

export default memo(TruePositionsCard);

const useStyles = ekranStili(r => ({
  card: {
    borderRadius: moderateScale(16),
    padding: moderateScale(14),
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(14),
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(16),
  },
  titleWithArrow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(6),
  },
  executeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(4),
  },
  goText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(13),
    lineHeight: moderateScale(16),
  },
  playButton: {
    width: moderateScale(26), // 36 * 0.72 = 25.92
    height: moderateScale(26),
    borderRadius: moderateScale(13),
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: horizontalScale(2), // Shift triangle right to visually center it
  },
  assetsList: {
    gap: verticalScale(4),
    marginBottom: verticalScale(14),
  },
  assetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(6),
  },
  assetPercentage: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(12),
    color: r('metin', K.white),
    width: horizontalScale(36),
  },
  assetSymbol: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
  },
  labelBadge: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(10),
    borderRadius: moderateScale(8),
    marginBottom: verticalScale(8),
  },
  labelContent: {
    flex: 1,
    gap: verticalScale(8),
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
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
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
  description: {
    flexShrink: 1,
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(11),
    lineHeight: moderateScale(16),
    color: r('soluk', K.white60),
  },
}));
