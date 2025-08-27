import { SafeAreaProvider } from 'react-native-safe-area-context';
import ThemeProvider from './ThemeProvider/ThemeProvider';

type AppProviderProps = {
  children: React.ReactNode;
};

export default function AppProvider({ children }: AppProviderProps) {
  return (
    <SafeAreaProvider>
      <ThemeProvider>{children}</ThemeProvider>
    </SafeAreaProvider>
  );
}
