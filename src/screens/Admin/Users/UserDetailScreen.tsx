import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Alert,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { ekranStili, useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { apiClient } from '../../../services/apiClient';
import BackHeader from '../../../components/BackHeader';
import { AdminHeader } from '../Caravan/CaravanAdminShared';
import Button from '../../../components/Button';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  moderateScale,
  verticalScale,
  horizontalScale,
} from '../../../utils/metrics';
import { AdminUserDetail, AdminWallet } from './types';
import { fromMemoryCore } from '../../../services/profile/wallet.wire';
// Cüzdan P1X defteridir (100 P1X = $1); araç ekranı EN (KARAR 23 b) → sanal $ metni.
import { p1xMetni } from '../../../sk/para/sanalDolar';

const UserDetailScreen = () => {
  const r = useRenk();
  const styles = useStyles();
  const navigation = useNavigation();
  const route = useRoute<any>();
  const { userId } = route.params;

  const [user, setUser] = useState<AdminUserDetail | null>(null);
  const [wallet, setWallet] = useState<AdminWallet | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);

  const AVAILABLE_ROLES = ['USER', 'ADMIN', 'SUPER_ADMIN'];

  const fetchUserStart = useCallback(async () => {
    try {
      setLoading(true);
      const [userRes, walletRes] = await Promise.all([
        apiClient.get<AdminUserDetail>(`/users/${userId}`),
        // Sunucuda cüzdanın adı memory core (A-1 sözleşmesi); çeviri tek yerde.
        apiClient.get<Record<string, unknown>>(`/users/${userId}/memory-core`),
      ]);

      if (userRes.error) {
        console.error(userRes.error);
        Alert.alert('Error', 'Failed to fetch user details');
        return;
      }

      const userData = userRes.data;
      setUser(userData);
      setWallet(walletRes.data ? fromMemoryCore(walletRes.data) : null);

      // Extract existing roles
      // Backend returns roles as string[] or object[]. Handle both.
      let currentRoles: string[] = [];
      if (userData.roles && Array.isArray(userData.roles)) {
        if (
          userData.roles.length > 0 &&
          typeof userData.roles[0] === 'string'
        ) {
          currentRoles = userData.roles;
        } else if (
          userData.roles.length > 0 &&
          typeof userData.roles[0] === 'object'
        ) {
          currentRoles = userData.roles.map((entry: any) => entry.role?.name || entry.name);
        }
      }
      setSelectedRoles(currentRoles);
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to fetch user details');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (userId) {
      fetchUserStart();
    }
  }, [userId, fetchUserStart]);

  const toggleRole = (role: string) => {
    if (selectedRoles.includes(role)) {
      setSelectedRoles(prev => prev.filter(item => item !== role));
    } else {
      setSelectedRoles(prev => [...prev, role]);
    }
  };

  const handleSaveRoles = async () => {
    try {
      setSaving(true);
      await apiClient.put(`/users/${userId}`, {
        roles: selectedRoles,
      });
      Alert.alert('Success', 'Roles updated successfully');
      fetchUserStart(); // Refresh data
    } catch (error: any) {
      console.error(error);
      Alert.alert(
        'Error',
        error?.response?.data?.message || 'Failed to update roles',
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading || !user) {
    return (
      <View
        style={[
          styles.container,
          {
            backgroundColor: r('zemin', K.black2),
            justifyContent: 'center',
            alignItems: 'center',
          },
        ]}
      >
        <Text style={{ color: r('vurgu', K.cyan) }}>Loading...</Text>
      </View>
    );
  }

  return (
    <View
      style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}
    >
      <AdminHeader
        title="User Details"
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'User Detail', body: 'View detailed information about a specific user including their profile, wallet, and subscription.' },
          { title: 'Admin Actions', body: 'From here you can review user data for support purposes. Subscription and role changes are managed through their respective admin modules.' },
        ]}
      />

      <ScrollView contentContainerStyle={styles.content}>
        <View
          style={[styles.section, { backgroundColor: r('kart', K.surfaceDark) }]}
        >
          <Text style={[styles.sectionTitle, { color: r('vurgu', K.cyan) }]}>
            Profile
          </Text>
          <DetailRow label="ID" value={user.id} />
          <DetailRow label="Username" value={user.username} />
          <DetailRow label="Email" value={user.email} />
          <DetailRow
            label="Verified"
            value={user.isVerified ? 'Yes' : 'No'}
          />
          <DetailRow label="Platform" value={user.platform} />
          <DetailRow
            label="Last Login"
            value={
              user.lastLoginAt
                ? new Date(user.lastLoginAt).toLocaleString()
                : 'Never'
            }
          />
        </View>

        <View
          style={[styles.section, { backgroundColor: r('kart', K.surfaceDark) }]}
        >
          <Text style={[styles.sectionTitle, { color: r('vurgu', K.cyan) }]}>
            Wallet
          </Text>
          {wallet ? (
            <>
              <DetailRow
                label="Balance"
                value={p1xMetni(wallet.usdBalance, 'en')}
              />
              <DetailRow
                label="Reserved"
                value={p1xMetni(wallet.usdReserved, 'en')}
              />
              <DetailRow label="Mode" value={wallet.mode} />
            </>
          ) : (
            <Text style={{ color: r('soluk', K.textMutedDark) }}>
              No wallet info
            </Text>
          )}
        </View>

        <View
          style={[styles.section, { backgroundColor: r('kart', K.surfaceDark) }]}
        >
          <Text
            style={[
              styles.sectionTitle,
              { color: r('vurgu', K.cyan), marginBottom: 10 },
            ]}
          >
            Manage Roles
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {AVAILABLE_ROLES.map(role => (
              <TouchableOpacity
                key={role}
                onPress={() => toggleRole(role)}
                style={[
                  styles.roleBadge,
                  {
                    backgroundColor: selectedRoles.includes(role)
                      ? r('vurgu', K.cyan)
                      : r('zemin', K.black2),
                    borderColor: r('vurgu', K.cyan),
                  },
                ]}
              >
                <Text
                  style={{
                    color: selectedRoles.includes(role)
                      ? r('vurguUstu', K.white)
                      : r('vurgu', K.cyan),
                    fontFamily: 'Inter-Medium',
                  }}
                >
                  {role}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <Button
            label="Save Roles"
            onPress={handleSaveRoles}
            loading={saving}
            style={[{ marginTop: 15 }]}
          />
        </View>
      </ScrollView>
    </View>
  );
};

const DetailRow = ({ label, value }: any) => {
  const r = useRenk();
  const styles = useStyles();

  return (
    <View style={styles.row}>
      <Text style={[styles.label, { color: r('soluk', K.textMutedDark) }]}>
        {label}:
      </Text>
      <Text style={[styles.value, { color: r('metin', K.white2) }]}>
        {value}
      </Text>
    </View>
  );
};

const useStyles = ekranStili(r => ({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: verticalScale(Platform.OS === 'android' ? 40 : 60),
    paddingBottom: verticalScale(10),
    paddingHorizontal: horizontalScale(10),
  },
  title: {
    fontSize: moderateScale(20),
    fontFamily: 'Inter-Bold',
    marginLeft: horizontalScale(10),
  },
  content: { padding: horizontalScale(20), paddingBottom: verticalScale(50) },
  section: {
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Inter-Bold',
    marginBottom: 5,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
    borderBottomWidth: 0.5,
    borderBottomColor: r('cizgi', K.hEEEEEE),
  },
  label: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
  },
  value: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    maxWidth: '70%',
    textAlign: 'right',
  },
  roleBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 10,
    marginBottom: 10,
  },
}));

export default UserDetailScreen;
