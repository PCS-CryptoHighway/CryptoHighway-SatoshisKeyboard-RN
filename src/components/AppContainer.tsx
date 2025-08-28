import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useTheme } from '../providers/ThemeProvider/ThemeProvider';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { verticalScale } from '../utils/metrics';

type AppContainerProps = {
  children: React.ReactNode;
  color?: string;
  paddingHorizontal?: number;
};

const AppContainer: React.FC<AppContainerProps> = ({
  children,
  color,
  paddingHorizontal,
}) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: color ? color : theme.colors.background,
          paddingTop: insets.top,
          paddingBottom:
            Platform.OS === 'ios'
              ? insets.bottom
              : insets.bottom + verticalScale(30),
          paddingHorizontal: paddingHorizontal,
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
