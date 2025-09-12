import { SafeAreaProvider } from 'react-native-safe-area-context';
import ThemeProvider from './ThemeProvider/ThemeProvider';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { ReactQueryProvider } from './QueryProvider';

type AppProviderProps = {
  children: React.ReactNode;
};

export default function AppProvider({ children }: AppProviderProps) {
  return (
    <SafeAreaProvider>
      <ReactQueryProvider>
        <BottomSheetModalProvider>
          <ThemeProvider>{children}</ThemeProvider>
        </BottomSheetModalProvider>
      </ReactQueryProvider>
    </SafeAreaProvider>
  );
}
