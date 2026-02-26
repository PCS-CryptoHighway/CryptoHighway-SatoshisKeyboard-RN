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
import {
  WebSocketContextType,
  WSMessageOut,
  WSMessageIn,
  OnlineCountPayload,
  WSMessageListener,
} from './types';

const WebSocketContext = createContext<WebSocketContextType | null>(null);

interface Props {
  children: ReactNode;
  token: string | null;
}

export const WebSocketProvider = ({ children, token }: Props) => {
  const [isConnected, setIsConnected] = useState(false);
  const [onlineCount, setOnlineCount] = useState<number | null>(null);

  const socket = useRef<WebSocket | null>(null);
  const reconnectTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const appState = useRef(AppState.currentState);

  const tokenRef = useRef(token);
  const messageListeners = useRef<Set<WSMessageListener>>(new Set());

  const subscribeMessages = useCallback((listener: WSMessageListener) => {
    messageListeners.current.add(listener);
    return () => {
      messageListeners.current.delete(listener);
    };
  }, []);

  const connect = useCallback(() => {
    if (
      socket.current?.readyState === WebSocket.OPEN ||
      socket.current?.readyState === WebSocket.CONNECTING
    ) {
      return;
    }

    const currentToken = tokenRef.current;
    if (!currentToken) return;

    if (reconnectTimeout.current) clearTimeout(reconnectTimeout.current);

    console.log('WS: Connecting...');
    const url = `wss://api.cryptohighway.app?token=${currentToken}`;

    try {
      const ws = new WebSocket(url);
      socket.current = ws;

      ws.onopen = () => {
        console.log('WS: Connected');
        setIsConnected(true);
      };

      ws.onclose = e => {
        console.log(`WS: Closed code=${e.code}`);
        setIsConnected(false);

        if (
          e.code !== 1000 &&
          e.code !== 1008 &&
          e.code !== 4001 &&
          e.code !== 4003
        ) {
          reconnectTimeout.current = setTimeout(() => {
            console.log('WS: Reconnecting...');
            connect();
          }, 3000);
        }
      };

      ws.onerror = e => {
        console.log('WS: Error', e.message);
      };

      ws.onmessage = event => {
        try {
          const data = JSON.parse(event.data) as WSMessageIn;

          if (data.type === 'onlineCount') {
            const payload = data.payload as OnlineCountPayload;
            setOnlineCount(payload.count);
          }

          messageListeners.current.forEach(listener => listener(data));
        } catch (err) {
          console.error('WS: Parse Error', err);
        }
      };
    } catch (err) {
      console.log('WS: Init Error', err);
      setIsConnected(false);
    }
  }, []);

  useEffect(() => {
    tokenRef.current = token;

    if (socket.current?.readyState === WebSocket.OPEN && token) {
      console.log('WS: Refreshing Auth Token...');
      socket.current.send(
        JSON.stringify({
          type: 'refreshAuth',
          payload: { token },
        }),
      );
    } else if (token && !isConnected) {
      connect();
    }
  }, [token, isConnected, connect]);

  useEffect(() => {
    connect();

    const subscription = AppState.addEventListener('change', nextAppState => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        console.log('WS: App came to foreground');
        if (!socket.current || socket.current.readyState === WebSocket.CLOSED) {
          connect();
        }
      }
      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
      if (reconnectTimeout.current) clearTimeout(reconnectTimeout.current);
      socket.current?.close();
    };
  }, [connect]);

  const sendMessage = useCallback((msg: WSMessageOut) => {
    if (socket.current && socket.current.readyState === WebSocket.OPEN) {
      socket.current.send(JSON.stringify(msg));
    } else {
      console.warn('WS: Cannot send, socket not open');
    }
  }, []);

  const reconnect = useCallback(async () => {
    console.log('WS: Force Reconnect Requested');
    if (socket.current) {
      socket.current.close();
      socket.current = null;
    }
    setIsConnected(false);

    // Give a small delay to ensure cleanup
    await new Promise<void>(resolve => setTimeout(() => resolve(), 500));

    return new Promise<void>((resolve, reject) => {
      // Create a temporary listener to detect connection
      const checkConnection = () => {
        if (socket.current?.readyState === WebSocket.OPEN) {
          resolve();
          return true;
        }
        return false;
      };

      // Poll for connection
      let attempts = 0;
      const pollInterval = setInterval(() => {
        attempts++;
        if (checkConnection()) {
          clearInterval(pollInterval);
        } else if (attempts > 20) {
          // 10 seconds timeout (20 * 500ms)
          clearInterval(pollInterval);
          reject(new Error('WS Reconnect Timeout'));
        }
      }, 500);

      // Trigger connect
      connect();
    });
  }, [connect]);

  const contextValue = useMemo(
    () => ({
      isConnected,
      sendMessage,
      subscribeMessages,
      onlineCount,
      reconnect,
    }),
    [isConnected, sendMessage, subscribeMessages, onlineCount, reconnect],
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
