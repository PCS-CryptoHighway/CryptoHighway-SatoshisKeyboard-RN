import { View, Text, ScrollView } from 'react-native';
import React from 'react';
import styles from './styles';
import SubHeader from '../../../components/SubHeader';
import { horizontalScale } from '../../../utils/metrics';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { SheetAPI } from '../../../store/sheetStore';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '@react-navigation/native';
import { ProfileStackParamList } from '../../../navigations/types';
import { useProfile } from '../../../hook/profile/profile.hook';
import { useAuthStore } from '../../../store/authStore';
import LogoutSheet from '../../../components/Sheet/LogoutSheet';
import AccountInfoItem from './AccountInfoItem';
import EditItem from './EditItem';
import EditAvatar from './EditAvatar';
import UserCircle from '../../../assets/icons/UserCircleGear.svg';
import Right from '../../../assets/icons/right.svg';
import FingerprintSimple from '../../../assets/icons/FingerprintSimple.svg';
const AccountInfoScreen = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp<ProfileStackParamList>>();
  const { data: profile } = useProfile();
  const user = useAuthStore(state => state.user);

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <SubHeader
        style={{ paddingLeft: horizontalScale(16) }}
        onCurrencyPress={() => navigation.navigate('Wallet')}
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Avatar + Username Card */}
        <View
          style={[
            styles.profileCard,
            {
              backgroundColor: theme.colors.surface,
            },
          ]}
        >
          <View style={styles.avatarRow}>
            <EditAvatar
              avatarUri={profile?.avatarUrl || ''}
              onEdit={() => console.log('Edit avatar')}
            />

            <Text
              style={[
                styles.username,
                {
                  color: theme.colors.onBackground,
                },
              ]}
            >
              {profile?.username || 'Unknown'}
            </Text>
          </View>

          <EditItem
            title="Registration Info"
            info={user?.email || 'No email'}
          />
        </View>

        {/* Verifications */}
        <View style={styles.itemsContainer}>
          <AccountInfoItem
            icon={
              <UserCircle
                width={horizontalScale(18)}
                height={horizontalScale(18)}
                fill={theme.colors.onBackground}
              />
            }
            title="Verifications"
            subtitle="Verified"
            buttonIcon={
              <Right
                width={horizontalScale(16)}
                height={horizontalScale(16)}
                fill={theme.colors.text.muted2}
              />
            }
            onPress={() => console.log('Verifications')}
          />

          {/* Security */}
          <AccountInfoItem
            icon={
              <FingerprintSimple
                width={horizontalScale(18)}
                height={horizontalScale(18)}
                fill={theme.colors.onBackground}
              />
            }
            title="Security"
            buttonIcon={
              <Right
                width={horizontalScale(16)}
                height={horizontalScale(16)}
                fill={theme.colors.text.muted2}
              />
            }
            onPress={() => console.log('Security')}
          />
        </View>
      </ScrollView>
    </View>
  );
};

export default AccountInfoScreen;
