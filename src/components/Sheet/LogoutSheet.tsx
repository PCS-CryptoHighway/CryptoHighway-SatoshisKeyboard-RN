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
import { deleteUser, getAuth, signOut } from '@react-native-firebase/auth';
import { useAuthStore } from '../../store/authStore';
import { useTranslation } from 'react-i18next';
import { useDeleteAccount } from '../../hook/profile/profile.hook';
import Spacer from '../Spacer';
import { COLORS } from '../../theme/colors';

interface LogoutSheetProps {
  id: string;
}

const LogoutSheet: React.FC<LogoutSheetProps> = ({ id }) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const setAuthenticated = useAuthStore(state => state.setAuthenticated);
  const user = useAuthStore(state => state.user);
  const { mutateAsync: deleteAccount } = useDeleteAccount();
  const handleLogout = async () => {
    try {
      await signOut(getAuth());
      setAuthenticated(false);
      SheetAPI.close(id);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleDeleteAccount = () => {
    SheetAPI.close(id);
    SheetAPI.open(
      'dialog',
      {
        title: t('deleteAccount.title'),
        message: t('deleteAccount.message'),
        primary: {
          label: t('deleteAccount.confirm'),
          onPress: async () => {
            try {
              if (user) {
                await deleteAccount();
                await deleteUser(user);
              }
              setAuthenticated(false);
              SheetAPI.close(id);
            } catch (error) {
              console.error('Delete account error:', error);
            }
          },
        },
        secondary: {
          label: t('deleteAccount.cancel'),
          onPress: () => {},
        },
      },
      {
        allowBackdropClose: true,
        snapPoints: ['30%'],
        initialSnapIndex: 0,
      },
    );
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: COLORS.surface2Active,
        },
      ]}
    >
      <Spacer height={verticalScale(45)} />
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
          {t('logoutSheet.logout')}
        </Text>
      </TouchableOpacity>
      <Spacer height={verticalScale(16)} />
      <TouchableOpacity
        onPress={handleDeleteAccount}
        style={[
          styles.logoutButton,
          {
            backgroundColor: theme.colors.errorOpacity,
          },
        ]}
        activeOpacity={0.3}
      >
        <Text
          style={[
            styles.logoutText,
            {
              color: theme.colors.error,
            },
          ]}
        >
          {t('logoutSheet.deleteAccount')}
        </Text>
      </TouchableOpacity>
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
    alignItems: 'center',
  },
  logoutText: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(16),
  },
});

export default LogoutSheet;
