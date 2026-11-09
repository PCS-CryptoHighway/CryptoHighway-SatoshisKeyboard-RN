import { useTranslation } from 'react-i18next';
import React, { useEffect, useRef, useMemo, useCallback, useState } from 'react';
import {
  Modal,
  Pressable,
  Text,
  View,
} from 'react-native';
import styles from './styles';
import Spacer from '../../../../components/Spacer';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../utils/metrics';
import Symbols from './components/Symbols';
import SymbolStats from './components/SymbolStats';
import Chart from './components/Chart';
import UPnlBar from './components/UPnlBar';
import RealizeSheet from './components/RealizeSheet';
import TradeList from './components/TradeList';
import { useCryptoContentController } from './hooks/useCryptoContentController';
import { useCryptoContentStore } from './stores/cryptoContent.store';
import TradesFilter from './components/TradesFilter';
import Button from '../../../../components/Button';
import { ekranStili, useRenk } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';
import { useAppNavigation } from '../../../../hooks/useAppNavigation';
import { useTerminalStore } from '../../store/terminalStore';
import { useWallet } from '../../../../hook/profile/profile.hook';

const CryptoContent = () => {
  const { t } = useTranslation();
  const r = useRenk();
  const sheetStyles = useSheetStyles();
  const selectedSymbol = useCryptoContentStore(state => state.selectedSymbol);
  const { navigateTo, navigation } = useAppNavigation();
  const { data: wallet } = useWallet();
  const {
    listRef,
    tradeFilter,
    isChartActive,
    handleChartTouchStart,
    handleChartTouchEnd,
  } = useCryptoContentController();

  const scrollToTopTrigger = useTerminalStore(s => s.scrollToTopTrigger);
  const scrollOffsetRef = useRef(0);
  const isFirstMount = useRef(true);

  // ── Barbell gate sheet ──────────────────────────────────
  const [showBarbellSheet, setShowBarbellSheet] = useState(false);
  const [showRealizeSheet, setShowRealizeSheet] = useState(false);

  const handleScroll = useCallback((event: any) => {
    scrollOffsetRef.current = event.nativeEvent.contentOffset.y;
  }, []);

  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    if (scrollToTopTrigger === 0) return;

    if (scrollOffsetRef.current <= 5) {
      listRef.current?.refetch();
    } else {
      listRef.current?.scrollToTop();
    }
  }, [scrollToTopTrigger, listRef]);

  const isBarbell = wallet?.strategyMode === 'BARBELL';

  const handleTrade = useCallback(
    (side: 'LONG' | 'SHORT') => {
      if (!isBarbell) {
        setShowBarbellSheet(true);
        return;
      }
      navigateTo('CreateOrderScreen', {
        symbol: selectedSymbol,
        initialSide: side,
      });
    },
    [isBarbell, navigateTo, selectedSymbol],
  );

  const handleGoToWallet = useCallback(() => {
    setShowBarbellSheet(false);
    // Navigate to Profile tab → then Wallet screen inside it
    (navigation as any).navigate('Profile', { screen: 'Wallet' });
  }, [navigation]);

  const handleOpenRealize = useCallback(() => {
    setShowRealizeSheet(true);
  }, []);

  const listHeaderComponent = useMemo(
    () => (
      <View style={styles.listHeader}>
        <SymbolStats />
        <UPnlBar onPress={handleOpenRealize} />
        <Spacer height={verticalScale(12)} />
        <View
          onTouchStart={handleChartTouchStart}
          onTouchEnd={handleChartTouchEnd}
          onTouchCancel={handleChartTouchEnd}
        >
          <Chart />
        </View>
        <Spacer height={verticalScale(8)} />
        <View style={styles.actionContainer}>
          <Button
            style={[styles.actionButton, styles.actionButtonText]}
            label={t('action.short')}
            onPress={() => handleTrade('SHORT')}
            color={[
              r('zarar', K.tradeSellDim, 0.2),
              r('zarar', K.tradeSell),
            ]}
          />
          <Button
            style={[styles.actionButton, styles.actionButtonText]}
            label={t('action.long')}
            onPress={() => handleTrade('LONG')}
            color={[
              r('kazanc', K.tradeBuyDim, 0.2),
              r('kazanc', K.tradeBuy),
            ]}
          />
        </View>
        <Spacer height={verticalScale(12)} />
      </View>
    ),
    [
      handleChartTouchEnd,
      handleChartTouchStart,
      handleTrade,
      handleOpenRealize,
      r,
    ],
  );

  const stickyHeader = useMemo(() => <TradesFilter />, []);

  const handleSymbolPress = useCallback(
    (symbol: string) => {
      if (symbol === selectedSymbol) {
        if (scrollOffsetRef.current <= 5) {
          listRef.current?.refetch();
        } else {
          listRef.current?.scrollToTop();
        }
      } else {
        listRef.current?.scrollToTop();
      }
    },
    [selectedSymbol, listRef],
  );

  return (
    <View style={[styles.screen, { paddingHorizontal: 0 }]}>
      <Spacer height={3} />
      <Symbols onSymbolPress={handleSymbolPress} />
      <Spacer height={3} />
      <View style={styles.listContainer}>
        <TradeList
          ref={listRef}
          filter={tradeFilter}
          ListHeaderComponent={listHeaderComponent}
          StickyHeaderComponent={stickyHeader}
          scrollEnabled={!isChartActive}
          onScroll={handleScroll}
        />
      </View>

      {/* ── Barbell Required Bottom Sheet ────────────────── */}
      <Modal
        visible={showBarbellSheet}
        transparent
        animationType="slide"
        onRequestClose={() => setShowBarbellSheet(false)}
      >
        <Pressable
          style={sheetStyles.backdrop}
          onPress={() => setShowBarbellSheet(false)}
        >
          <Pressable style={sheetStyles.sheet} onPress={() => {}}>
            <View style={sheetStyles.handle} />
            <Text style={sheetStyles.icon}>⚡</Text>
            <Text style={sheetStyles.title}>{t('cryptoContent.barbellRequired.title')}</Text>
            <Text style={sheetStyles.desc}>
              {t('cryptoContent.barbellRequired.description')}
            </Text>
            <Pressable style={sheetStyles.button} onPress={handleGoToWallet}>
              <Text style={sheetStyles.buttonText}>
                {t('cryptoContent.barbellRequired.goToWallet')}
              </Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      {/* ── Realize All Positions Sheet ───────────────────── */}
      <RealizeSheet
        visible={showRealizeSheet}
        onClose={() => setShowRealizeSheet(false)}
      />
    </View>
  );
};

export default React.memo(CryptoContent);

const useSheetStyles = ekranStili(r => ({
  backdrop: {
    flex: 1,
    backgroundColor: r('perde', K.a000000_55),
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: r('derinlik', K.h0A0E12),
    borderTopLeftRadius: moderateScale(24),
    borderTopRightRadius: moderateScale(24),
    paddingHorizontal: horizontalScale(24),
    paddingTop: verticalScale(12),
    paddingBottom: verticalScale(36),
    alignItems: 'center',
  },
  handle: {
    width: moderateScale(40),
    height: moderateScale(4),
    borderRadius: 2,
    backgroundColor: r('cizgi', K.aFFFFFF_20),
    marginBottom: verticalScale(20),
  },
  icon: {
    fontSize: moderateScale(36),
    marginBottom: verticalScale(12),
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(18),
    color: r('metin', K.white),
    textAlign: 'center',
    marginBottom: verticalScale(8),
  },
  desc: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(14),
    color: r('metinYumusak', K.aFFFFFF_70),
    textAlign: 'center',
    lineHeight: moderateScale(22),
    marginBottom: verticalScale(24),
    paddingHorizontal: horizontalScale(8),
  },
  button: {
    width: '100%',
    backgroundColor: r('vurgu', K.h2DD4A8),
    borderRadius: moderateScale(14),
    paddingVertical: verticalScale(14),
    alignItems: 'center',
  },
  buttonText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(15),
    color: r('vurguUstu', K.h0A0E12),
  },
}));
