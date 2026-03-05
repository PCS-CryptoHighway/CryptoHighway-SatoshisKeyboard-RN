import React, { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  View,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  Text,
} from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import styles from './styles';
import SubHeader from '../../components/SubHeader';
import TruePositionsCard from './TruePositionsCard';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { useCurrentSignal, useSignalPositions } from '../../hook/signal.hook';
import Spacer from '../../components/Spacer';
import CurrentMarket from './CurrentMarket';
import { IPosition } from '../../services/market/market.types';
import { TradeCard } from '../../components/TradeCard';
import { useScreenRefresh } from '../../store/refreshStore';

const SignalScreen = () => {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const flatListRef = useRef<FlatList<IPosition>>(null);

  useScreenRefresh('Signal', flatListRef);

  const [refreshing, setRefreshing] = useState(false);

  const { data: signal, refetch: refetchSignal } = useCurrentSignal();

  const {
    data: positions,
    isLoading: isLoadingPositions,
    refetch: refetchPositions,
  } = useSignalPositions();

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refetchPositions();
      await refetchSignal();
    } catch (error) {
      console.error('Refresh sırasında hata oluştu:', error);
    } finally {
      setRefreshing(false);
    }
  }, [refetchSignal, refetchPositions]);

  const renderItem = useCallback(({ item }: { item: IPosition }) => {
    return (
      <TradeCard
        variant="POSITION"
        positionId={item.id}
        liqudationPrice={item.liquidationPrice}
        pnlSnapshot={item.pnlUsd}
        size={item.sizeUsd}
        netValue={item.marginUsd}
        entryPrice={item.entryPrice}
        symbol={item.symbol}
        leverage={item.leverage}
        side={item.side}
        source={'SIGNAL'}
      />
    );
  }, []);

  const renderEmpty = useCallback(() => {
    if (isLoadingPositions) {
      return (
        <View style={emptyStyles.container}>
          <ActivityIndicator color={theme.colors.primary} />
        </View>
      );
    }
    return (
      <View style={emptyStyles.container}>
        <Text style={[emptyStyles.title, { color: theme.colors.onBackground }]}>
          {t('signal.empty.title')}
        </Text>
        <Text
          style={[emptyStyles.description, { color: theme.colors.text.muted2 }]}
        >
          {t('signal.empty.description')}
        </Text>
      </View>
    );
  }, [isLoadingPositions, theme.colors, t]);

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <SubHeader style={{ paddingLeft: horizontalScale(16) }} pool="ACTIVITY" />
      <View style={styles.listContainer}>
        <FlatList
          ref={flatListRef}
          data={positions?.data ?? []}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListHeaderComponent={useCallback(
            () =>
              signal && (
                <>
                  <TruePositionsCard signal={signal} />
                  <Spacer height={verticalScale(16)} />
                </>
              ),
            [signal],
          )}
          ListEmptyComponent={renderEmpty}
          renderItem={renderItem}
          ItemSeparatorComponent={useCallback(
            () => (
              <Spacer height={verticalScale(8)} />
            ),
            [],
          )}
          ListFooterComponent={useCallback(
            () => signal && <CurrentMarket signal={signal} />,
            [signal],
          )}
        />
      </View>
    </View>
  );
};

export default SignalScreen;

const emptyStyles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(60),
    paddingHorizontal: horizontalScale(32),
  },
  title: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(16),
    textAlign: 'center',
    marginBottom: verticalScale(8),
  },
  description: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(14),
    textAlign: 'center',
    lineHeight: moderateScale(20),
  },
});
