import React, { useMemo, memo, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import Check from '../../assets/icons/Check.svg';
import Play from '../../assets/icons/play.svg';
import { SheetAPI } from '../../store/sheetStore';
import { useApplySignal } from '../../hook/signal.hook';
import {
  ICurrentSignal,
  ISignalAsset,
} from '../../services/signal/signal.types';

type TruePositionsCardProps = {
  signal?: ICurrentSignal;
  isLoadingSignal: boolean;
};

const TruePositionsCard = memo(
  ({ signal, isLoadingSignal }: TruePositionsCardProps) => {
    const { theme } = useTheme();
    const applySignalMutation = useApplySignal();

    // Hesaplamalar doğru, aynen koruyoruz
    const { variableAssets, usdtAsset } = useMemo(() => {
      if (!signal?.assets?.length) {
        return { variableAssets: [], usdtAsset: undefined };
      }

      const usdt = signal.assets.find(
        (a: ISignalAsset) => a.symbol.toUpperCase() === 'USDT',
      );

      const others = signal.assets
        .filter((a: ISignalAsset) => a.symbol.toUpperCase() !== 'USDT')
        .sort(
          (a: ISignalAsset, b: ISignalAsset) => b.percentage - a.percentage,
        );

      return { variableAssets: others, usdtAsset: usdt };
    }, [signal]);

    const truePositionLabel = signal?.truePositionLabel ?? '—';

    // Handler'ı useCallback içine aldık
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
              await applySignalMutation.mutateAsync();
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
    }, [applySignalMutation]);

    return (
      <View style={styles.wrapper}>
        <View
          style={[styles.container, { backgroundColor: theme.colors.surface }]}
        >
          <Text style={[styles.title, { color: theme.colors.onBackground }]}>
            True Position
          </Text>
          <View style={styles.descriptionContainer}>
            <Text style={[styles.description, { color: theme.colors.primary }]}>
              {isLoadingSignal ? 'Loading...' : truePositionLabel}
            </Text>
            {!isLoadingSignal && signal ? (
              <Check
                color={theme.colors.primary}
                width={horizontalScale(16)}
                height={verticalScale(16)}
              />
            ) : null}
          </View>
        </View>

        <View
          style={[
            styles.detailsContainer,
            { backgroundColor: theme.colors.surface + 'a6' },
          ]}
        >
          {variableAssets.length === 0 ? (
            <View
              style={[
                styles.detailsTextContainer,
                { marginTop: verticalScale(12) },
              ]}
            >
              <Text
                style={[
                  styles.detailsText,
                  { color: theme.colors.onBackground },
                ]}
              >
                %{usdtAsset?.percentage ?? 100}
              </Text>
              <Text
                style={[
                  styles.detailsText,
                  { color: theme.colors.onBackground },
                ]}
              >
                Cash $
              </Text>
            </View>
          ) : (
            <>
              {variableAssets.map((asset: ISignalAsset, index: number) => (
                <View
                  key={`${asset.symbol}-${index}`}
                  style={[
                    styles.detailsTextContainer,
                    index === 0 && { marginTop: verticalScale(12) },
                  ]}
                >
                  <Text
                    style={[
                      styles.detailsText,
                      { color: theme.colors.onBackground },
                    ]}
                  >
                    %{asset.percentage}
                  </Text>
                  <Text
                    style={[
                      styles.detailsText,
                      { color: theme.colors.onBackground },
                    ]}
                  >
                    Spot ${asset.symbol.toUpperCase()}
                  </Text>
                </View>
              ))}

              <View style={styles.detailsTextContainer}>
                <Text
                  style={[
                    styles.detailsText,
                    { color: theme.colors.onBackground },
                  ]}
                >
                  %{usdtAsset?.percentage ?? 0}
                </Text>
                <Text
                  style={[
                    styles.detailsText,
                    { color: theme.colors.onBackground },
                  ]}
                >
                  Cash $
                </Text>
              </View>
            </>
          )}
        </View>

        <TouchableOpacity
          style={[
            styles.floatingButton,
            { backgroundColor: theme.colors.primary },
          ]}
          onPress={handleApplySignal}
          activeOpacity={0.8}
        >
          <View style={styles.iconContainer}>
            <Play
              width={moderateScale(16)}
              height={moderateScale(16)}
              fill={theme.colors.background}
            />
          </View>
        </TouchableOpacity>
      </View>
    );
  },
);

export default TruePositionsCard;

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    alignSelf: 'center',
    marginTop: verticalScale(16),
  },
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    columnGap: horizontalScale(16),
    width: moderateScale(280),
    height: verticalScale(33),
    borderRadius: moderateScale(8), // Köşeleri biraz yumuşatmak isteyebilirsin
  },
  title: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(16),
  },
  description: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(14),
  },
  descriptionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(4),
  },
  detailsContainer: {
    width: moderateScale(280),
    height: verticalScale(93),
    borderRadius: moderateScale(8),
    marginTop: verticalScale(2), // Üstteki kartla biraz boşluk
  },
  detailsTextContainer: {
    flexDirection: 'row',
    alignSelf: 'center',
    columnGap: horizontalScale(8),
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(2),
  },
  detailsText: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(12),
  },
  iconContainer: {
    marginLeft: horizontalScale(2),
  },
  floatingButton: {
    position: 'absolute',
    bottom: verticalScale(8),
    right: horizontalScale(8),
    width: moderateScale(32),
    height: moderateScale(32),
    borderRadius: moderateScale(16),
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});
