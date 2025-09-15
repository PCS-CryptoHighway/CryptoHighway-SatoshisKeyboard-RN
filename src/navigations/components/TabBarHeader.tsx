// src/navigation/TabBarHeader.tsx
import React from 'react';
import { BottomTabHeaderProps } from '@react-navigation/bottom-tabs';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Pressable,
  TouchableOpacity,
} from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { TYPOGRAPHY } from '../../theme/typography';
import { verticalScale } from '../../utils/metrics';
import { COLORS } from '../../theme/colors';
import { getAuth, signOut } from '@react-native-firebase/auth';
import { useAuthStore } from '../../store/authStore';

const DEFAULT_AVATAR = 'https://i.pravatar.cc/100?img=3'; // geçici varsayılan url

const TabBarHeader: React.FC<BottomTabHeaderProps> = ({
  route,
  navigation,
  options,
}) => {
  const { theme } = useTheme();
  const setAuthenticated = useAuthStore(state => state.setAuthenticated);
  const title =
    typeof options.headerTitle === 'string'
      ? options.headerTitle
      : (options.title as string) ?? route.name;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.background,
          borderBottomWidth: 1,
          borderBottomColor: COLORS.border,
        },
      ]}
    >
      <Text
        numberOfLines={1}
        ellipsizeMode="tail"
        style={[TYPOGRAPHY.tabTitle, { color: theme.colors.onBackground }]}
      >
        {title}
      </Text>

      <TouchableOpacity
        onPress={async () => {
          await signOut(getAuth());
          setAuthenticated(false);
        }}
        style={styles.avatarBtn}
      >
        <Image source={{ uri: DEFAULT_AVATAR }} style={[styles.avatar]} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: verticalScale(53),
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    // borderBottomWidth: 0, // çizgi istemiyorsan transparan bırakıyoruz
  },
  avatarBtn: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: verticalScale(24),
    height: verticalScale(24),
    borderRadius: verticalScale(16),
    backgroundColor: '#D9D9D9',
    borderWidth: StyleSheet.hairlineWidth,
  },
});

export default React.memo(TabBarHeader);
