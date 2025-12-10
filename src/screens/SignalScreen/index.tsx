import React, { useCallback, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  Text,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import styles from './styles';
import SubHeader from '../../components/SubHeader';
import TruePositionsCard from './TruePositionsCard';
import FireButton from './FireButton';

import { BaseTradeCard } from '../MarketScreen/Trades/BaseTradeCard';
import { PositionBody } from '../MarketScreen/Trades/PositionBody';

import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { useCurrentSignal, useSignalPositions } from '../../hook/signal.hook';
import { SilkroadTabParamList } from '../../navigations/types';
import { NavigationProp } from '@react-navigation/native';
import TabHeader from '../../components/TabHeader';
import Spacer from '../../components/Spacer';
import CurrentMarket from './CurrentMarket';
import { IPosition } from '../../services/market/market.types';
import { LivePnLBadge } from '../../components/LivePnLBadge';

const SignalScreen = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp<SilkroadTabParamList>>();

  const flatListRef = useRef<FlatList<IPosition>>(null);

  const [refreshing, setRefreshing] = useState(false);

  const {
    data: signal,
    refetch: refetchSignal,
    isLoading: isLoadingSignal,
    isFetching: isFetchingSignal,
  } = useCurrentSignal();

  const {
    data: positions,
    isLoading: isLoadingPositions,
    isFetching: isFetchingPositions,
    refetch: refetchPositions,
  } = useSignalPositions();

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([refetchSignal(), refetchPositions()]);
    } catch (error) {
      console.error('Refresh sırasında hata oluştu:', error);
    } finally {
      setRefreshing(false);
    }
  }, [refetchSignal, refetchPositions]);

  const handleTitlePress = useCallback(() => {
    flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
    onRefresh();
  }, [onRefresh]);

  const handleCardPress = useCallback(() => {
    navigation.navigate('Game', { screen: 'Market' });
  }, [navigation]);

  const renderItem = useCallback(
    ({ item }: { item: IPosition }) => {
      return (
        <BaseTradeCard
          symbol={item.symbol}
          leverage={item.leverage}
          side={item.side}
          onPress={handleCardPress}
          headerRightComponent={
            <LivePnLBadge
              positionId={item.id}
              initialPnl={item.pnlUsd}
              marginUsd={item.marginUsd}
            />
          }
          bodyComponent={
            <PositionBody
              size={item.sizeUsd}
              marginUsd={item.marginUsd}
              entryPrice={item.entryPrice}
              symbol={item.symbol}
              liqudationPrice={item.liquidationPrice}
              harvested={item.actioned || false}
            />
          }
        />
      );
    },
    [handleCardPress],
  );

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
          No Signal Positions
        </Text>
        <Text
          style={[emptyStyles.description, { color: theme.colors.text.muted2 }]}
        >
          You don't have any signal positions yet.
        </Text>
      </View>
    );
  }, [isLoadingPositions, theme.colors]);

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <TabHeader
        title="Signal"
        onTitlePress={handleTitlePress}
        onAvatarPress={() =>
          navigation.navigate('Profile', { screen: 'Profile' })
        }
      />
      <SubHeader style={{ paddingLeft: horizontalScale(16) }} />
      <View style={styles.listContainer}>
        <FlatList
          ref={flatListRef}
          data={positions}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListHeaderComponent={() =>
            signal && (
              <>
                <TruePositionsCard signal={signal} />
                <Spacer height={verticalScale(16)} />
              </>
            )
          }
          ListEmptyComponent={renderEmpty}
          renderItem={renderItem}
          ItemSeparatorComponent={() => <Spacer height={verticalScale(8)} />}
          ListFooterComponent={() =>
            signal && <CurrentMarket signal={signal} />
          }
        />
      </View>
      <View style={styles.floatingButtonContainer}>
        <FireButton
          onAction={() => {
            console.log('Fire action');
          }}
          color={theme.colors.secondary}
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
