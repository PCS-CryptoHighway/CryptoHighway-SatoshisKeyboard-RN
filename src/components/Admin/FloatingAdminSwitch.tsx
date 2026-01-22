import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { useAuthStore } from '../../store/authStore';
import { useAppStore } from '../../store/appStore';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { moderateScale } from '../../utils/metrics';
import { useProfile } from '../../hook/profile/profile.hook';

const FloatingAdminSwitch = () => {
  const { theme } = useTheme();
  const isAdminMode = useAppStore(state => state.isAdminMode);
  const setAdminMode = useAppStore(state => state.setAdminMode);

  // Use profile hook to check roles - relies on backend responding with roles
  const { data: profile } = useProfile();

  const hasAdminRole = React.useMemo(() => {
    return (
      profile?.roles?.some(role => ['ADMIN', 'SUPER_ADMIN'].includes(role)) ??
      false
    );
  }, [profile]);

  if (!hasAdminRole) return null;

  const toggleMode = () => {
    setAdminMode(!isAdminMode);
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          backgroundColor: isAdminMode
            ? theme.colors.error
            : theme.colors.success,
        },
      ]}
      onPress={toggleMode}
      activeOpacity={0.8}
    >
      <Text style={styles.text}>{isAdminMode ? 'User' : 'Admin'}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    zIndex: 9999, // Ensure it is on top
  },
  text: {
    color: '#fff',
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(12),
  },
});

export default FloatingAdminSwitch;
