import { SafeAreaProvider } from 'react-native-safe-area-context';
import ThemeProvider from './ThemeProvider/ThemeProvider';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';

type AppProviderProps = {
  children: React.ReactNode;
};

export default function AppProvider({ children }: AppProviderProps) {
  return (
    <SafeAreaProvider>
      <BottomSheetModalProvider>
        <ThemeProvider>{children}</ThemeProvider>
      </BottomSheetModalProvider>
    </SafeAreaProvider>
  );
}
