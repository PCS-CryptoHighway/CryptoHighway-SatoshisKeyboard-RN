// src/screens/ProPlaceholderScreen.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../providers/ThemeProvider/ThemeProvider';
import { useSelectedModuleConfig } from '../store/moduleStore';
import { moderateScale } from '../utils/metrics';

const ProPlaceholderScreen: React.FC = () => {
  const { theme } = useTheme();
  const moduleConfig = useSelectedModuleConfig();

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <Text style={[styles.title, { color: theme.colors.onBackground }]}>
        {moduleConfig.label}
      </Text>
      <Text style={[styles.subtitle, { color: theme.colors.text.muted }]}>
        Pro Mode
      </Text>
      <Text style={[styles.description, { color: theme.colors.text.muted2 }]}>
        Coming Soon
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: moderateScale(24),
  },
  title: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(32),
    marginBottom: moderateScale(8),
  },
  subtitle: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(18),
    marginBottom: moderateScale(16),
  },
  description: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(14),
    textAlign: 'center',
  },
});

export default ProPlaceholderScreen;
