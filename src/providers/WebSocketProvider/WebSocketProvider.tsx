import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from 'react';
import { WebSocketContextType, WSMessageOut, WSMessageIn } from './types';

const WebSocketContext = createContext<WebSocketContextType | null>(null);

interface Props {
  children: ReactNode;
  token: string | null;
}

export const WebSocketProvider = ({ children, token }: Props) => {
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<WSMessageIn | null>(null);
  const socket = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!token) return;

    const url = `wss://api.cryptohighway.app?token=${token}`;
    socket.current = new WebSocket(url);

    socket.current.onopen = () => {
      setIsConnected(true);
    };

    socket.current.onclose = () => {
      setIsConnected(false);
    };

    socket.current.onerror = e => {
      console.error('WS Error', e);
    };

    socket.current.onmessage = event => {
      try {
        const data = JSON.parse(event.data) as WSMessageIn;
        setLastMessage(data);
      } catch (err) {
        console.error('Parse Error', err);
      }
    };

    return () => {
      socket.current?.close();
    };
  }, [token]);

  const sendMessage = (msg: WSMessageOut) => {
    if (socket.current && socket.current.readyState === WebSocket.OPEN) {
      socket.current.send(JSON.stringify(msg));
    }
  };

  return (
    <WebSocketContext.Provider
      value={{ isConnected, sendMessage, lastMessage }}
    >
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
