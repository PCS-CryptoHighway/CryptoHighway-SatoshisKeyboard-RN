import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../providers/ThemeProvider/ThemeProvider';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type AppContainerProps = {
  children: React.ReactNode;
  color?: string;
};

const AppContainer: React.FC<AppContainerProps> = ({ children, color }) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: color ? color : theme.colors.background,
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
        },
      ]}
    >
      {children}
    </View>
  );
};

export default React.memo(AppContainer);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
