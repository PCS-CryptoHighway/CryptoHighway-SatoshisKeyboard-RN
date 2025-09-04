import React from 'react';
import { Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { useTheme } from '../providers/ThemeProvider/ThemeProvider';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { verticalScale } from '../utils/metrics';

type AppContainerProps = {
  children: React.ReactNode;
  color?: string;
  paddingHorizontal?: number;
  style?: StyleProp<ViewStyle>;
};

const AppContainer: React.FC<AppContainerProps> = ({
  children,
  color,
  paddingHorizontal,
  style,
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
          paddingHorizontal,
        },
        style,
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
    alignItems: 'center',
    justifyContent: 'center',
  },
});
