import React, { createContext, useContext, useEffect, useState } from 'react';
import { LogBox } from 'react-native';
import { initConnection, endConnection } from 'react-native-iap';
import { createUILogger } from '../utils/logger';

// Suppress RN-IAP red-screen on emulators without Google Play
LogBox.ignoreLogs(['[RN-IAP] Failed to initialize IAP connection']);

const logger = createUILogger('Provider:IAP');

interface IAPContextValue {
  isIAPReady: boolean;
  iapError: Error | null;
}

const IAPContext = createContext<IAPContextValue>({
  isIAPReady: false,
  iapError: null,
});

export const useIAPReady = () => useContext(IAPContext);

interface IAPProviderProps {
  children: React.ReactNode;
}

/**
 * IAP Provider that initializes the connection to the billing service.
 * This is required for react-native-iap v14+ to work properly.
 * Must wrap any component that uses useIAP hook.
 */
export const IAPProvider: React.FC<IAPProviderProps> = ({ children }) => {
  const [isIAPReady, setIsIAPReady] = useState(false);
  const [iapError, setIapError] = useState<Error | null>(null);

  useEffect(() => {
    let isMounted = true;

    const init = async () => {
      try {
        logger.info('Initializing IAP connection...');
        const result = await initConnection();
        logger.info('IAP connection result:', result);

        if (isMounted) {
          setIsIAPReady(true);
        }
      } catch (error: any) {
        logger.error('IAP initConnection failed:', error);
        if (isMounted) {
          setIapError(error);
          setIsIAPReady(false);
        }
      }
    };

    init();

    return () => {
      isMounted = false;
      // End connection when provider unmounts
      endConnection()
        .then(() => logger.info('IAP connection ended'))
        .catch(err => logger.warn('Error ending IAP connection:', err));
    };
  }, []);

  return (
    <IAPContext.Provider value={{ isIAPReady, iapError }}>
      {children}
    </IAPContext.Provider>
  );
};

export default IAPProvider;
