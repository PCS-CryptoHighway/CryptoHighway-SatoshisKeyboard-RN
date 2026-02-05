import { SafeAreaProvider } from 'react-native-safe-area-context';
import ThemeProvider from './ThemeProvider/ThemeProvider';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { ReactQueryProvider } from './QueryProvider';
import { IAPProvider } from './IAPProvider';

type AppProviderProps = {
  children: React.ReactNode;
};

export default function AppProvider({ children }: AppProviderProps) {
  return (
    <SafeAreaProvider>
      <IAPProvider>
        <ReactQueryProvider>
          <BottomSheetModalProvider>
            <ThemeProvider>{children}</ThemeProvider>
          </BottomSheetModalProvider>
        </ReactQueryProvider>
      </IAPProvider>
    </SafeAreaProvider>
  );
}
