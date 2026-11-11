import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
  ReactNode,
  useMemo,
} from 'react';
import { AppState } from 'react-native';
import { getAuth, getIdToken } from '@react-native-firebase/auth';
import { API_URL, WS_URL } from '@env';
import {
  WebSocketContextType,
  WSMessageOut,
  WSMessageIn,
  WSMessageListener,
} from './types';
import { IstemciDurumu, WsIstemcisi } from './wsIstemcisi';
import { wsAdresiCoz } from './wsAdresi';
import { fiyatDeposu } from '../Price/fiyatDeposu';
import { queryClient } from '../QueryProvider';
import { useAuthStore } from '../../store/authStore';
import { cuzdanDurtusunuIsle } from './cuzdanDurtusu';
import { createUILogger } from '../../utils/logger';

const WebSocketContext = createContext<WebSocketContextType | null>(null);

interface Props {
  children: ReactNode;
  token: string | null;
}

const logger = createUILogger('WS');

const tazeToken = async (zorla: boolean): Promise<string | null> => {
  const kullanici = getAuth().currentUser;
  if (!kullanici) return null;
  return getIdToken(kullanici, zorla);
};

export const WebSocketProvider = ({ children, token }: Props) => {
  const istemci = useMemo(() => {
    const taban = wsAdresiCoz(WS_URL, API_URL);
    if (!taban) logger.warn('WS adresi yok (WS_URL/API_URL) — fiyat OFFLINE');
    return new WsIstemcisi(taban, {
      soketKur: adres => new WebSocket(adres) as any,
      tokenAl: tazeToken,
      zamanla: (fn, ms) => setTimeout(fn, ms),
      iptal: t => clearTimeout(t as ReturnType<typeof setTimeout>),
      rastgele: Math.random,
      gunluk: (olay, veri) => logger.info(olay, veri),
    });
  }, []);

  const [durum, setDurum] = useState<IstemciDurumu>(istemci.durum);
  const [onlineCount, setOnlineCount] = useState<number | null>(null);
  const messageListeners = useRef<Set<WSMessageListener>>(new Set());
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    const durumBitir = istemci.durumDinle(d => {
      setDurum(d);
      fiyatDeposu.baglantiDegisti(d === 'acik');
    });
    const mesajBitir = istemci.dinle(mesaj => {
      if (mesaj.type === 'market:price_update') {
        // Kare başına tek commit: depo tamponlar, rAF'te bir kez yayınlar.
        fiyatDeposu.fiyatlariAl(mesaj.payload);
        return;
      }
      if (mesaj.type === 'onlineCount' && typeof mesaj.payload?.count === 'number') {
        setOnlineCount(mesaj.payload.count);
      }
      // Bakiye taşımayan dürtü → cüzdan REST'ten yeniden okunur.
      if (cuzdanDurtusunuIsle(mesaj, queryClient, useAuthStore.getState().user?.uid)) {
        logger.info('ws.cuzdan_durtusu', { reason: mesaj.payload?.reason });
      }
      messageListeners.current.forEach(fn => fn(mesaj as WSMessageIn));
    });
    const onPlan = AppState.addEventListener('change', sonraki => {
      if (appState.current.match(/inactive|background/) && sonraki === 'active') {
        istemci.eylemleYenidenBaglan(); // insan eylemi: devri de geri alır
      }
      appState.current = sonraki;
    });
    return () => {
      durumBitir();
      mesajBitir();
      onPlan.remove();
      istemci.kapat();
      fiyatDeposu.baglantiDegisti(false);
    };
  }, [istemci]);

  useEffect(() => {
    istemci.tokenDegisti(token);
  }, [istemci, token]);

  const subscribeMessages = useCallback((listener: WSMessageListener) => {
    messageListeners.current.add(listener);
    return () => {
      messageListeners.current.delete(listener);
    };
  }, []);

  const sendMessage = useCallback(
    (msg: WSMessageOut) => {
      const gitti = istemci.gonder(msg);
      if (!gitti) logger.warn('WS kapalı, gönderilemedi', { type: msg.type });
      return gitti;
    },
    [istemci],
  );

  const baglantiDinle = useCallback(
    (fn: (acik: boolean) => void) => {
      // Önce bugünkü gerçek durum: köprü soket zaten açıkken kurulursa vuruşlar kuyrukta kalmaz.
      fn(istemci.durum === 'acik');
      return istemci.durumDinle(d => fn(d === 'acik'));
    },
    [istemci],
  );

  /** Zorla yeniden bağlan; 10 sn içinde açılmazsa reddeder. */
  const reconnect = useCallback(
    () =>
      new Promise<void>((resolve, reject) => {
        let bitti = false;
        const son = (hata?: Error) => {
          if (bitti) return;
          bitti = true;
          clearTimeout(sure);
          birak();
          hata ? reject(hata) : resolve();
        };
        const birak = istemci.durumDinle(d => {
          if (d === 'acik') son();
        });
        const sure = setTimeout(() => son(new Error('WS Reconnect Timeout')), 10_000);
        istemci.zorlaYenidenBaglan();
        if (istemci.durum === 'acik') son();
        if (istemci.durum === 'adres_yok') son(new Error('WS adresi yok'));
      }),
    [istemci],
  );

  const contextValue = useMemo(
    () => ({
      isConnected: durum === 'acik',
      durum,
      sendMessage,
      baglantiDinle,
      subscribeMessages,
      onlineCount,
      reconnect,
    }),
    [durum, sendMessage, baglantiDinle, subscribeMessages, onlineCount, reconnect],
  );

  return (
    <WebSocketContext.Provider value={contextValue}>
      {children}
    </WebSocketContext.Provider>
  );
};

export const useWebSocket = () => {
  const context = useContext(WebSocketContext);
  if (!context)
    throw new Error('useWebSocket must be used within WebSocketProvider');
  return context;
};
