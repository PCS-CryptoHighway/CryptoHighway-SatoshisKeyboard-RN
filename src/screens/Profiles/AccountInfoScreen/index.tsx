import { View, Text, ScrollView } from 'react-native';
import React from 'react';
import styles from './styles';
import SubHeader from '../../../components/SubHeader';
import { horizontalScale, verticalScale } from '../../../utils/metrics';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '@react-navigation/native';
import { ProfileStackParamList } from '../../../navigations/types';
import { useProfile } from '../../../hook/profile/profile.hook';
import { useAuthStore } from '../../../store/authStore';
import EditItem from './EditItem';
import EditAvatar from './EditAvatar';
import { useTranslation } from 'react-i18next';
import { formatDate } from '../../../utils/formatter';
import Spacer from '../../../components/Spacer';

const AccountInfoScreen = () => {
  const r = useRenk();
  const navigation = useNavigation<NavigationProp<ProfileStackParamList>>();
  const { data: profile } = useProfile();
  const user = useAuthStore(state => state.user);
  const { t, i18n } = useTranslation(undefined, {
    keyPrefix: 'accountInfoScreen',
  });
  return (
    <View
      style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}
    >
      <SubHeader
        paraGizli
        style={{ paddingLeft: horizontalScale(16) }}
        onCurrencyPress={() => navigation.navigate('Wallet')}
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View
          style={[
            styles.profileCard,
            {
              backgroundColor: r('kart', K.surfaceDark),
            },
          ]}
        >
          <View style={styles.avatarRow}>
            <EditAvatar />

            <Text
              style={[
                styles.username,
                {
                  color: r('metin', K.white2),
                },
              ]}
            >
              {profile?.username || t('accountInfoScreen.unknownUser')}
            </Text>
          </View>

          <EditItem
            title={t('registrationInfo', 'Registration Info')}
            info={user?.email || 'No email'}
          />
          <Spacer height={verticalScale(8)} />
          <EditItem
            title={t('registrationDate', 'Registration Date')}
            info={
              formatDate(profile?.createdAt, i18n.language) ||
              'No registration date'
            }
          />
        </View>

        {/* <View style={styles.itemsContainer}>
          <AccountInfoItem
            icon={
              <UserCircle
                width={horizontalScale(18)}
                height={horizontalScale(18)}
                fill={theme.colors.onBackground}
              />
            }
            title={t('verifications', 'Verifications')}
            subtitle={t('verified', 'Verified')}
            buttonIcon={
              <Right
                width={horizontalScale(16)}
                height={horizontalScale(16)}
                fill={theme.colors.text.muted2}
              />
            }
            onPress={() => {}}
          />

          <AccountInfoItem
            icon={
              <FingerprintSimple
                width={horizontalScale(18)}
                height={horizontalScale(18)}
                fill={theme.colors.onBackground}
              />
            }
            title={t('security', 'Security')}
            buttonIcon={
              <Right
                width={horizontalScale(16)}
                height={horizontalScale(16)}
                fill={theme.colors.text.muted2}
              />
            }
            onPress={() => {}}
          />
        </View> */}
      </ScrollView>
    </View>
  );
};

export default AccountInfoScreen;
