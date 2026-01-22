import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import {
  moderateScale,
  verticalScale,
  horizontalScale,
} from '../../../utils/metrics';

import { useNavigation } from '@react-navigation/native';

const AdminDashboardScreen = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.onBackground }]}>
          Admin Panel
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.text.muted }]}>
          System Management Dashboard
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <MenuButton
          title="Create Signal"
          onPress={() => navigation.navigate('CreateSignal')}
          theme={theme}
        />
        <MenuButton
          title="Game Management"
          onPress={() => navigation.navigate('GameList')}
          theme={theme}
        />
        <MenuButton
          title="Item Management"
          onPress={() => navigation.navigate('ItemList')}
          theme={theme}
        />
        <MenuButton
          title="User Management"
          onPress={() => navigation.navigate('UserList')}
          theme={theme}
        />
        <MenuButton
          title="Notification Templates"
          onPress={() => navigation.navigate('NotificationTemplateList')}
          theme={theme}
        />
        <Text style={{ color: theme.colors.text.muted, marginTop: 20 }}>
          More modules coming soon...
        </Text>
      </ScrollView>
    </View>
  );
};

const MenuButton = ({ title, onPress, theme }: any) => (
  <TouchableOpacity
    style={[
      styles.menuButton,
      {
        backgroundColor: theme.colors.surface,
        borderColor: theme.colors.border,
      },
    ]}
    onPress={onPress}
  >
    <Text style={[styles.menuText, { color: theme.colors.onBackground }]}>
      {title}
    </Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(60), // Status bar spacing
    paddingBottom: verticalScale(20),
  },
  title: {
    fontSize: moderateScale(28),
    fontFamily: 'DMSans-Bold',
    marginBottom: verticalScale(5),
  },
  subtitle: {
    fontSize: moderateScale(16),
    fontFamily: 'DMSans-Medium',
  },
  content: {
    padding: horizontalScale(20),
  },
  menuButton: {
    padding: verticalScale(15),
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: verticalScale(10),
    alignItems: 'center',
  },
  menuText: {
    fontSize: moderateScale(16),
    fontFamily: 'DMSans-Bold',
  },
});

export default AdminDashboardScreen;
