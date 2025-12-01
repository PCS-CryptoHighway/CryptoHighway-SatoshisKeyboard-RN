// src/components/Sheet/LogoutSheet.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { SheetAPI } from '../../store/sheetStore';
import { getAuth, signOut } from '@react-native-firebase/auth';
import { useAuthStore } from '../../store/authStore';

interface LogoutSheetProps {
  id: string;
}

const LogoutSheet: React.FC<LogoutSheetProps> = ({ id }) => {
  const { theme } = useTheme();
  const setAuthenticated = useAuthStore(state => state.setAuthenticated);

  const handleLogout = async () => {
    try {
      await signOut(getAuth());
      setAuthenticated(false);
      SheetAPI.close(id);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
        },
      ]}
    >
      <TouchableOpacity
        onPress={handleLogout}
        style={[
          styles.logoutButton,
          {
            backgroundColor: theme.colors.surfaceVariant,
          },
        ]}
        activeOpacity={0.7}
      >
        <Text
          style={[
            styles.logoutText,
            {
              color: theme.colors.onBackground,
            },
          ]}
        >
          Logout
        </Text>
      </TouchableOpacity>

      <View style={styles.spacer} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  logoutButton: {
    width: horizontalScale(350),
    alignSelf: 'center',
    borderRadius: moderateScale(8),
    paddingVertical: verticalScale(16),
    paddingHorizontal: horizontalScale(16),
    marginTop: verticalScale(45),
    alignItems: 'center',
  },
  logoutText: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(16),
  },
  spacer: {
    flex: 1,
  },
});

export default LogoutSheet;
