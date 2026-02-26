import { useEffect, useRef, useState, useCallback } from 'react';
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';
import RNRestart from 'react-native-restart';
import { useTranslation } from 'react-i18next';
import { Text } from 'react-native';
import { SheetAPI } from '../store/sheetStore';
import { useWebSocket } from '../providers/WebSocketProvider/WebSocketProvider';
import { checkConnection as checkBinanceConnection } from '../services/binance/binance.service';

const BARRIER_SHEET_ID = 'network-barrier-sheet';

export const NetworkBarrier = () => {
  const { t } = useTranslation();
  const { reconnect: reconnectWS } = useWebSocket();
  const [isOffline, setIsOffline] = useState(false);
  const isRecovering = useRef(false);

  const showBlockingSheet = useCallback(() => {
    SheetAPI.open(
      'notice',
      {
        title: t('common.network.title'),
        message: t('common.network.description'),
        icon: <Text style={{ fontSize: 40 }}>📡</Text>,
      },
      {
        id: BARRIER_SHEET_ID,
        allowBackdropClose: false,
        blocking: true,
        // Assuming the sheet store/host respects specific options or acts as modal
        // Note: 'any' cast might be needed if types are strict and options are limited
      } as any,
    );
  }, [t]);

  const handleRecovery = useCallback(async () => {
    if (isRecovering.current) return;
    isRecovering.current = true;

    // Update UI to show "Reconnecting..."
    SheetAPI.update(BARRIER_SHEET_ID, {
      props: {
        title: t('common.network.reconnecting'),
        message: t('common.network.description'),
        icon: <Text style={{ fontSize: 40 }}>🔄</Text>,
      } as any,
    });

    try {
      // 5-8 seconds timeout as requested
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Recovery Timeout')), 8000),
      );

      const recoveryTask = Promise.all([
        reconnectWS(),
        checkBinanceConnection().then(ok => {
          if (!ok) throw new Error('Binance Connection Failed');
        }),
      ]);

      await Promise.race([recoveryTask, timeoutPromise]);

      // Success
      SheetAPI.close(BARRIER_SHEET_ID);
    } catch (error) {
      console.error('Network Recovery Failed:', error);
      // Hard Reset
      RNRestart.Restart();
    } finally {
      isRecovering.current = false;
    }
  }, [reconnectWS, t]);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
      const offline = state.isConnected === false; // Explicit check for false (null is determining)

      if (offline && !isOffline) {
        // Detected Offline
        setIsOffline(true);
        showBlockingSheet();
      } else if (!offline && isOffline) {
        // Detected Online (Recovery)
        setIsOffline(false);
        handleRecovery();
      }
    });

    return () => unsubscribe();
  }, [isOffline, showBlockingSheet, handleRecovery]);

  return null;
};
